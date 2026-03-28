const axios = require("axios");
const User = require("../models/UserModel");
const makeCall = require("../utils/twilioService");

const addDailyData = async (req, res) => {
    try {
        //const userId = req.user.id;
        const userId = req.user.userId; // ✅ from auth middleware

        let {
            mood,
            sleepHours,
            screenTime,
            stepCount,
            aqi
        } = req.body;

        // Normalize values to avoid blank string/undefined values
        mood = mood || 'neutral';
        sleepHours = Number(sleepHours || 0);
        screenTime = Number(screenTime || 0);
        stepCount = Number(stepCount || 0);
        aqi = Number(aqi || 0);

        if (!Number.isFinite(sleepHours) || !Number.isFinite(screenTime) || !Number.isFinite(stepCount) || !Number.isFinite(aqi)) {
            return res.status(400).json({ message: 'Invalid numeric values provided for daily tracker' });
        }

        // =========================
        // 🔍 CHECK USER
        // =========================
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // =========================
        // 🤖 CALL ML MODEL (FIXED)
        // =========================
        const stressPayload = {
          mood,
          sleepHours,
          screenTime,
          stepCount,
          aqi,
          // keep legacy mapping for compatibility
          avg_sleep: sleepHours,
          screen_time: screenTime,
          activity: stepCount.toString()
        };

        // debug: ensure the model receives all fields as expected
        console.log('Tracker->predict-stress payload:', stressPayload);

        const mlRes = await axios.post(
            'https://ai-stress-service.onrender.com/predict-stress',
            stressPayload
        );

        const { stress_score, risk_level } = mlRes.data;

        // Normalize risk level to valid enum values
        const normalizedRisk = (risk_level || 'low').toString().toLowerCase();
        const riskMap = {
            critical: 'high',
            high: 'high',
            medium: 'medium',
            moderate: 'moderate',
            low: 'low'
        };
        const riskToSave = riskMap[normalizedRisk] || 'low';

        // debug: normalization output
        console.log('Normalized risk level', normalizedRisk, '->', riskToSave);

        // =========================
        // � SAVE DATA (MATCH YOUR SCHEMA)
        // =========================
        user.sleep.push({ avg_sleep: sleepHours });
        user.screenTime.push({ screenTime });
        user.activity.push({ stepCount, aqi });
        user.moods.push({ emotion: { primary: mood } });
        user.stress.push({ stress_score, risk_level: riskToSave });

        await user.save();

        // =========================
        // ⏱️ REFRESH FROM DB FOR STRESS BASED CALL
        // =========================
        const userSaved = await User.findById(userId).select('stress username email');
        const latestStress = userSaved.stress?.at(-1);
        const storedStress = latestStress?.stress_score ?? 0;

        console.log('DB stress score:', storedStress, 'DB risk level:', latestStress?.risk_level);

        if (storedStress > 8) {
            await makeCall({
                userId,
                username: userSaved.username || userSaved.email || 'User',
                mood,
                stressLevel: storedStress,
                riskLevel: latestStress?.risk_level || 'low'
            });
        }

        // =========================
        // 📦 RESPONSE
        // =========================
        user.sleep.push({
            avg_sleep: sleepHours
        });

        user.screenTime.push({
            screenTime: screenTime
        });

        user.activity.push({
            stepCount: stepCount,
            aqi: aqi
        });

        user.moods.push({
            emotion: { primary: mood }
        });

        user.stress.push({
            stress_score: stress_score,
            risk_level: riskToSave
        });

        await user.save();

        // =========================
        // 📦 RESPONSE
        // =========================
        res.json({
            message: "Daily data + ML stored ✅",
            input: {
                avg_sleep: sleepHours,
                screen_time: screenTime,
                activity: stepCount,
                aqi,
                mood
            },
            output: {
                stress_score,
                risk_level
            }
        });

    } catch (err) {
        console.error("Tracker Error:", err.response?.data || err.message);

        res.status(500).json({
            error: err.response?.data || err.message
        });
    }
};

module.exports = { addDailyData };