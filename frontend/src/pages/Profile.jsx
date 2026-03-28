import { useEffect, useState } from 'react';
import { fetchProfile } from '../services/profileService';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProfile();
        setProfile(data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || 'Cannot load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p className="text-rose-300">{error}</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <section className="glass-card p-5 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-sky-500/30 grid place-items-center text-2xl font-bold">{profile.initials || 'U'}</div>
          <div>
            <p className="text-lg font-semibold">{profile.username}</p>
            <p className="text-xs text-slate-300">Member since {profile.memberSince}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(profile.stats || {}).map(([key, value]) => (
            <div key={key} className="rounded-xl bg-slate-900/40 p-3">
              <p className="text-xs uppercase text-slate-300">{key.replace(/([A-Z])/g, ' $1')}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Profile;
