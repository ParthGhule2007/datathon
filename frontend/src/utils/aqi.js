const OPEN_WEATHER_TOKEN = import.meta.env.VITE_OPENWEATHER_KEY || '';

export const fetchAqi = async (latitude, longitude) => {
  if (!OPEN_WEATHER_TOKEN) {
    throw new Error('OpenWeather API key is not configured');
  }

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/air_pollution?lat=${latitude}&lon=${longitude}&appid=${OPEN_WEATHER_TOKEN}`
  );

  if (!response.ok) {
    throw new Error('AQI fetch failed');
  }

  const data = await response.json();
  const aqiValue = data.list?.[0]?.main?.aqi || 1;

  // OpenWeather AQI is 1-5, map to 0-500
  const mapped = Math.round((aqiValue / 5) * 500);
  return mapped;
};
