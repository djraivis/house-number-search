import { useState } from 'react';
import { Search, Clock, Calendar, Film, Info, Eye, Tag } from 'lucide-react';

interface EpisodeData {
  item_type: string;
  id: number;
  house_number: string;
  image: string;
  name: string;
  synopsis: string;
  synopsis_short: string;
  episode_number: number;
  series_number: string;
  series_id: number;
  series_image: string;
  show_support_link: boolean;
  video_id: number;
  content_duration: number;
  variant: string;
  definition: string;
  guidance_age: string;
  guidance_text: string;
  available_start: string;
  available_end: string;
  available_start_unix: number;
  available_end_unix: number;
  channel: string;
  is_feature: boolean;
  duration: number;
  has_subtitles: boolean;
  has_audio_description: boolean;
  watch_online_link: string;
  credits_cuepoint: number;
  brand_id: number;
  brand_slug: string;
  brand_name: string;
  brand_description: string;
  brand_medium_description: string;
  hide_episode_title: boolean;
  available_episodes: number;
  brand_is_feature: boolean;
  brand_subcategories: number[];
  brand_image: string;
  brand_primary_category: string;
  brand_primary_subcategory: string;
  hero_image_4k: string;
  restrict_hd_on_web: boolean;
}

function App() {
  const [houseNumber, setHouseNumber] = useState('CTCL286R');
  const [episodeData, setEpisodeData] = useState<EpisodeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);

  const fetchEpisodeData = async () => {
    if (!houseNumber.trim()) {
      setError('Please enter a house number');
      return;
    }

    setLoading(true);
    setError(null);
    setEpisodeData(null);

    try {
      const response = await fetch(
        `https://cfschedules.uktv.co.uk/vod/episode/?house_number=${encodeURIComponent(houseNumber)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setEpisodeData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch episode data');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">House Number Search</h1>
          <p className="text-slate-600">Search episodes by house number</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={houseNumber}
              onChange={(e) => setHouseNumber(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchEpisodeData()}
              placeholder="Enter house number (e.g., CTCL286R)"
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={fetchEpisodeData}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
            >
              <Search size={20} />
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-8">
            <p className="font-medium">Error: {error}</p>
          </div>
        )}

        {episodeData && (
          <>
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setShowJson(!showJson)}
                className="px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
              >
                {showJson ? 'Show Visual View' : 'Show JSON View'}
              </button>
            </div>

            {showJson ? (
              <div className="bg-slate-900 rounded-xl shadow-lg p-6 overflow-auto">
                <pre className="text-green-400 text-sm font-mono">
                  {JSON.stringify(episodeData, null, 2)}
                </pre>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="relative h-96 overflow-hidden">
                  <img
                    src={episodeData.hero_image_4k || episodeData.image}
                    alt={episodeData.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 bg-red-600 rounded-full text-xs font-bold uppercase">
                        {episodeData.channel}
                      </span>
                      <span className="px-3 py-1 bg-blue-600 rounded-full text-xs font-bold">
                        {episodeData.definition}
                      </span>
                      {episodeData.has_subtitles && (
                        <span className="px-3 py-1 bg-green-600 rounded-full text-xs font-bold">
                          Subtitles
                        </span>
                      )}
                      {episodeData.has_audio_description && (
                        <span className="px-3 py-1 bg-purple-600 rounded-full text-xs font-bold">
                          Audio Description
                        </span>
                      )}
                    </div>
                    <h2 className="text-4xl font-bold mb-2">{episodeData.brand_name}</h2>
                    <p className="text-xl text-slate-200">
                      S{episodeData.series_number} E{episodeData.episode_number}: {episodeData.name}
                    </p>
                  </div>
                </div>

                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-lg">
                      <Clock className="text-blue-600" size={24} />
                      <div>
                        <p className="text-xs text-slate-600 font-medium">Duration</p>
                        <p className="text-lg font-bold text-slate-800">{formatDuration(episodeData.duration)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-lg">
                      <Film className="text-green-600" size={24} />
                      <div>
                        <p className="text-xs text-slate-600 font-medium">Episodes</p>
                        <p className="text-lg font-bold text-slate-800">{episodeData.available_episodes}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-lg">
                      <Tag className="text-purple-600" size={24} />
                      <div>
                        <p className="text-xs text-slate-600 font-medium">Rating</p>
                        <p className="text-lg font-bold text-slate-800">{episodeData.guidance_age}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-lg">
                      <Info className="text-orange-600" size={24} />
                      <div>
                        <p className="text-xs text-slate-600 font-medium">House Number</p>
                        <p className="text-lg font-bold text-slate-800">{episodeData.house_number}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-slate-800 mb-3">Synopsis</h3>
                    <p className="text-slate-700 leading-relaxed">{episodeData.synopsis}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div>
                      <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Calendar size={18} className="text-blue-600" />
                        Available From
                      </h4>
                      <p className="text-slate-700">{formatDate(episodeData.available_start)}</p>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Calendar size={18} className="text-red-600" />
                        Available Until
                      </h4>
                      <p className="text-slate-700">{formatDate(episodeData.available_end)}</p>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h4 className="font-bold text-slate-800 mb-3">Series Information</h4>
                    <div className="flex items-start gap-4 bg-slate-50 p-4 rounded-lg">
                      <img
                        src={episodeData.brand_image}
                        alt={episodeData.brand_name}
                        className="w-32 h-32 object-cover rounded-lg"
                      />
                      <div>
                        <h5 className="text-xl font-bold text-slate-800 mb-2">{episodeData.brand_name}</h5>
                        <p className="text-slate-700 mb-2">{episodeData.brand_medium_description}</p>
                        <div className="flex gap-2">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {episodeData.brand_primary_category}
                          </span>
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            {episodeData.brand_primary_subcategory}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {episodeData.guidance_text && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-8">
                      <p className="text-amber-900">
                        <span className="font-bold">Content Guidance:</span> {episodeData.guidance_text}
                      </p>
                    </div>
                  )}

                  <a
                    href={episodeData.watch_online_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
                  >
                    <Eye size={20} />
                    Watch Online
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
