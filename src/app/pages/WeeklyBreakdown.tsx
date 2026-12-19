import { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import { tribeBadgeClass } from '../lib/tribeStyles';
import { BarChart3, ChevronDown, ExternalLink } from 'lucide-react';

const EPISODE_BREAKDOWNS: Record<string, Record<number, string>> = {
  '51': {
    2: 'https://assets.globaltv.com/wp-content/uploads/2026/09/survivor-51-episode-2-points.jpg',
    3: 'https://assets.globaltv.com/wp-content/uploads/2026/10/08124654/survivor-51-episode-3-points.jpg',
    4: 'https://assets.globaltv.com/wp-content/uploads/2026/10/15152531/survivor-51-episode-4-points_v2.jpg',
    5: 'https://assets.globaltv.com/wp-content/uploads/2026/10/22143109/survivor-51-episode-5-points.jpg',
    6: 'https://assets.globaltv.com/wp-content/uploads/2026/10/29133258/survivor-51-episode-6-points.jpg',
    7: 'https://assets.globaltv.com/wp-content/uploads/2026/10/05153503/survivor-51-episode-7-points.jpg',
    8: 'https://assets.globaltv.com/wp-content/uploads/2026/11/12151459/survivor-51-episode-8-points.jpg',
    9: 'https://assets.globaltv.com/wp-content/uploads/2026/11/19154120/survivor-51-episode-9-points.jpg',
    10: 'https://assets.globaltv.com/wp-content/uploads/2026/11/26134128/survivor-51-episode-10-points.jpg',
    11: 'https://assets.globaltv.com/wp-content/uploads/2026/12/03144243/survivor-51-episode-11-points.jpg',
    12: 'https://assets.globaltv.com/wp-content/uploads/2026/12/10150241/survivor-51-episode-12-points.jpg',
    13: 'https://assets.globaltv.com/wp-content/uploads/2026/12/17142111/survivor-51-episode-13-points.jpg',
  },
};

export function WeeklyBreakdown() {
  const { getWeeklyBreakdown, contestants, currentWeek, hasStarted, season, weeklyScores } = useGame();
  const weekOptions = [...new Set(weeklyScores.map((score) => score.weekNumber))].sort(
    (a, b) => a - b
  );
  const [selectedWeek, setSelectedWeek] = useState(currentWeek || weekOptions[0] || 1);

  useEffect(() => {
    if (currentWeek) setSelectedWeek(currentWeek);
  }, [currentWeek]);

  const weeklyData = getWeeklyBreakdown(selectedWeek);
  const weekScores = weeklyData.map((d) => d.weekTotal);
  const maxScore = Math.max(...weekScores, 0);
  const lastScoredWeek = (contestantId: string) =>
    weeklyScores
      .filter((score) => score.contestantId === contestantId)
      .reduce((latest, score) => Math.max(latest, score.weekNumber), 0);
  const isGoneThisWeek = (contestant?: { id: string; isEliminated: boolean }) =>
    Boolean(contestant?.isEliminated && selectedWeek > lastScoredWeek(contestant.id));

  if (!hasStarted) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Weekly Breakdown</h2>
          <p className="text-gray-500 mt-1">View scores by week</p>
        </div>
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <BarChart3 className="size-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No weekly scores yet</p>
          <p className="text-sm mt-1">
            {season.label} weekly results will show up here after the first scored episode.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Weekly Breakdown</h2>
          <p className="text-gray-500 mt-1">View scores by week</p>
        </div>

        {/* Week Selector */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Week</label>
          <div className="relative">
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(Number(e.target.value))}
              className="appearance-none w-full sm:w-48 px-4 py-2.5 pr-10 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium text-gray-900"
            >
              {weekOptions.map((week) => (
                <option key={week} value={week}>
                  Week {week}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-5 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Family Member Scores */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h3 className="text-lg font-semibold text-gray-900">Week {selectedWeek} Scores</h3>
          {EPISODE_BREAKDOWNS[season.id]?.[selectedWeek] ? (
            <a
              href={EPISODE_BREAKDOWNS[season.id][selectedWeek]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600"
            >
              Points breakdown
              <ExternalLink className="size-3.5 shrink-0" />
            </a>
          ) : null}
        </div>

        <div className="p-6 space-y-6">
          {weeklyData
            .sort((a, b) => b.weekTotal - a.weekTotal)
            .map((data) => {
              const percentage = maxScore > 0 ? (data.weekTotal / maxScore) * 100 : 0;

              return (
                <div key={data.familyMember.id} className="space-y-3">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="size-4 rounded-full ring-2 ring-white shadow"
                        style={{ backgroundColor: data.familyMember.color }}
                      />
                      <h4 className="font-semibold text-gray-900">{data.familyMember.name}</h4>
                    </div>
                    <div className="text-2xl font-bold text-gray-900">{data.weekTotal} pts</div>
                  </div>

                  {/* Progress Bar */}
                  <div className="score-bar-track h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500 rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: data.familyMember.color,
                      }}
                    />
                  </div>

                  {/* Castaway Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-7">
                    {data.contestantScores
                      .filter((cs) => cs.counted)
                      .map((cs) => {
                      const eliminated = isGoneThisWeek(cs.contestant);

                      return (
                        <div
                          key={`${cs.contestant?.id}-${cs.pickWeek}`}
                          className={`flex items-center justify-between text-sm p-2 bg-gray-50 rounded ${
                            eliminated ? 'opacity-50' : ''
                          }`}
                        >
                          <span className={eliminated ? 'line-through text-gray-400' : 'text-gray-600'}>
                            {cs.contestant?.name}
                          </span>
                          <span className={`font-medium ${eliminated ? 'text-gray-400' : 'text-gray-900'}`}>
                            {cs.points} pts
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Castaways Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">
            All Castaways — Week {selectedWeek}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Castaway
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tribe
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Points
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {contestants.map((castaway) => {
                const points =
                  weeklyScores.find(
                    (score) =>
                      score.weekNumber === selectedWeek && score.contestantId === castaway.id
                  )?.points ?? 0;
                const eliminated = isGoneThisWeek(castaway);

                return (
                  <tr key={castaway.id} className={eliminated ? 'opacity-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`font-medium ${eliminated ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                        {castaway.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tribeBadgeClass(castaway.tribe)}`}
                      >
                        {castaway.tribe}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-lg font-semibold ${eliminated ? 'text-gray-400' : 'text-gray-900'}`}>
                        {points}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
