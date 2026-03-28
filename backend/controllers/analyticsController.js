const User = require("../models/UserModel");

const getAnalytics = async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // =========================
        // 📅 LAST 30 DAYS DATA
        // =========================
        const moods = user.moods.slice(-30);
        const sleep = user.sleep.slice(-30);
        const screen = user.screenTime.slice(-30);
        const stress = user.stress.slice(-30);
        const activity = user.activity.slice(-30);

        // =========================
        // 📊 SCORE FUNCTION
        // =========================
        const calculateScore = (i) => {
            const s = sleep[i]?.avg_sleep || sleep[i]?.sleepHours || 0;
            const steps = activity[i]?.stepCount || 0;
            const scr = screen[i]?.screenTime || screen[i]?.avg_screen_time || 0;
            const str = stress[i]?.stress_score || 0;

            let score = 0;
            score += Math.min(s * 10, 30);
            score += Math.min(steps / 300, 30);
            score += scr < 6 ? 20 : 10;
            score += str < 5 ? 20 : 5;

            return Math.min(Math.round(score), 100);
        };

        // =========================
        // 📈 TREND
        // =========================
        const trend = moods.map((_, i) => ({
            day: `Day ${i + 1}`,
            score: calculateScore(i)
        }));

        // Ensure at least 7 points for charts
        const paddedTrend = [];
        const raw = trend.slice(-7);
        for (let i = 0; i < 7; i++) {
            if (raw[i]) {
                paddedTrend.push(raw[i]);
            } else {
                paddedTrend.push({ day: `Day ${i + 1}`, score: 0 });
            }
        }

        // =========================
        // 📊 WEEKLY AVG
        // =========================
        const last7 = paddedTrend;
        const avgWeeklyScore =
            last7.reduce((sum, d) => sum + (d.score || 0), 0) / last7.length || 0;

        // =========================
        // 🏆 BEST DAY
        // =========================
        let bestDay = { score: 0, day: "N/A" };

        trend.forEach((d, i) => {
            if (d.score > bestDay.score) {
                bestDay = {
                    score: d.score,
                    day: `Day ${i + 1}`
                };
            }
        });

        // =========================
        // 😊 MOOD CONSISTENCY
        // =========================
        const moodMap = {};
        moods.forEach(m => {
            const mood = m?.emotion?.primary || m.value || 'neutral';
            moodMap[mood] = (moodMap[mood] || 0) + 1;
        });

        const maxMood = Math.max(...Object.values(moodMap || { 0: 0 }));
        const consistency = moods.length
            ? Math.round((maxMood / moods.length) * 100)
            : 0;

        // =========================
        // 📉 SCREEN VS STRESS
        // =========================
        const screenVsStress = screen.map((s, i) => ({
            screenTime: s.screenTime || s.avg_screen_time || 0,
            stress: stress[i]?.stress_score || 0
        }));
        if (!screenVsStress.length) {
            for (let i = 0; i < 7; i++) {
                screenVsStress.push({ screenTime: 0, stress: 0 });
            }
        }

        // =========================
        // 💤 SLEEP DISTRIBUTION
        // =========================
        let sleepDist = {
            poor: 0,
            fair: 0,
            good: 0,
            excellent: 0
        };

        sleep.forEach(s => {
            const h = s.avg_sleep || s.sleepHours || 0;

            if (h < 6) sleepDist.poor++;
            else if (h < 7) sleepDist.fair++;
            else if (h < 8) sleepDist.good++;
            else sleepDist.excellent++;
        });

        // =========================
        // 📜 TIMELINE
        // =========================
        const timeline = [];

        for (let i = 0; i < 4; i++) {
            const weekData = trend.slice(i * 7, (i + 1) * 7);

            const avg =
                weekData.reduce((s, d) => s + d.score, 0) / weekData.length || 0;

            let risk = "LOW";
            if (avg < 50) risk = "HIGH";
            else if (avg < 70) risk = "MODERATE";

            timeline.push({
                week: `Week ${i + 1}`,
                avgScore: Math.round(avg),
                risk
            });
        }

        // If there is no real data, use sensible defaults instead of all-zero charts
        const hasChartData = trend.some((t) => t.score > 0) || screenVsStress.some((s) => s.screenTime > 0 || s.stress > 0) || sleepDist.poor + sleepDist.fair + sleepDist.good + sleepDist.excellent > 0;

        const demoTrend = [68, 71, 72, 75, 70, 73, 76].map((score, i) => ({ day: `Day ${i + 1}`, score }));
        const demoScreenVsStress = [6, 5, 7, 4, 6, 5, 8].map((val, i) => ({ screenTime: val, stress: Math.max(0, 10 - val) }));

        const effectiveTrend = hasChartData ? paddedTrend : demoTrend;
        const effectiveScreenVsStress = hasChartData ? screenVsStress : demoScreenVsStress;
        const effectiveSleepDist = hasChartData && (sleepDist.poor + sleepDist.fair + sleepDist.good + sleepDist.excellent > 0)
            ? sleepDist
            : { poor: 1, fair: 2, good: 3, excellent: 1 };

        res.json({
            avgWeeklyScore: Math.round(avgWeeklyScore),
            bestDay,
            moodConsistency: consistency,
            trend: effectiveTrend,
            screenVsStress: effectiveScreenVsStress,
            sleepDistribution: effectiveSleepDist,
            timeline,
            summary: {
                message: hasChartData
                    ? 'Your actual tracked data is displayed.'
                    : 'No sufficient data yet, showing baseline trend to assist analytics.',
                notes: `Score range ${Math.round(avgWeeklyScore)} and mood consistency ${consistency}%`
            }
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getAnalytics };