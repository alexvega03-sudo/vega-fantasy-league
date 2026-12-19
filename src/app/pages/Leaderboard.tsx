import { useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { LeaderDelight } from '../components/LeaderDelight';
import { RankChange } from '../components/RankChange';
import { Trophy, TrendingUp } from 'lucide-react';

export function Leaderboard() {
  const { getLeaderboard, hasStarted, season, currentWeek, weeklyScores } = useGame();
  const bannerRef = useRef<HTMLDivElement>(null);
  const [confettiRun, setConfettiRun] = useState(0);
  const leaderboard = getLeaderboard();
  const leader = leaderboard[0];
  const winner = season.winnerId
    ? leaderboard.find((entry) => entry.familyMember.id === season.winnerId)
    : undefined;
  const featured = season.archived ? (winner ?? leader) : leader;
  const celebrate = season.archived && winner !== undefined;
  const leaderColor = featured?.familyMember.color ?? '#3b82f6';
  const previousWeek = [...new Set(weeklyScores.map((score) => score.weekNumber))]
    .filter((week) => week < currentWeek)
    .sort((a, b) => a - b)
    .at(-1);
  const previousRanks = new Map(
    previousWeek === undefined
      ? []
      : getLeaderboard(previousWeek).map((entry, index) => [entry.familyMember.id, index + 1])
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Leaderboard</h2>
          <p className="text-gray-500 mt-1">
            {season.archived ? `${season.label} final standings` : 'Current standings in the fantasy league'}
          </p>
        </div>
        <TrendingUp className="size-8 text-blue-500" />
      </div>

      {!hasStarted || leaderboard.length === 0 ? (
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          <Trophy className="size-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">Season {season.id} hasn't started yet</p>
          <p className="text-sm mt-1">
            Scores will appear here after the draft and the first week of points.
          </p>
        </div>
      ) : (
        <>
          <div
            ref={bannerRef}
            className={`leader-banner relative rounded-xl p-6 shadow-lg ${
              celebrate ? 'winner-banner' : 'text-white'
            }`}
            style={celebrate ? undefined : { background: leaderColor }}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="size-6 shrink-0" />
                  <span className="text-sm font-medium opacity-90">
                    {season.archived ? 'Season Winner' : 'Current Leader'}
                  </span>
                </div>
                <h3 className="text-4xl font-bold truncate">{featured.familyMember.name}</h3>
                <p className="text-2xl font-semibold mt-2">{featured.totalPoints} points</p>
              </div>
              {season.archived ? (
                celebrate ? (
                  <button
                    type="button"
                    aria-label="Celebrate the winner"
                    title="Celebrate!"
                    onClick={() => setConfettiRun((n) => n + 1)}
                    className="size-20 bg-white/40 rounded-full flex items-center justify-center shrink-0 cursor-pointer border-0 p-0 transition-transform hover:scale-105 active:scale-95"
                  >
                    <Trophy className="size-12" />
                  </button>
                ) : (
                  <div className="size-20 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                    <Trophy className="size-12" />
                  </div>
                )
              ) : (
                <LeaderDelight week={currentWeek} />
              )}
            </div>
          </div>
          {celebrate && <ConfettiBurst originRef={bannerRef} trigger={confettiRun} />}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">Rankings</h3>
            </div>

            <div className="divide-y divide-gray-200">
              {leaderboard.map((entry, index) => {
                const isLeader = index === 0;
                const currentRank = index + 1;
                const previousRank = previousRanks.get(entry.familyMember.id);
                const rankChange =
                  previousRank === undefined ? 0 : previousRank - currentRank;

                return (
                  <div
                    key={entry.familyMember.id}
                    className={`px-6 py-5 flex items-center justify-between ${
                      isLeader ? 'bg-gray-50/80' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 flex items-center justify-center">
                        <span className="text-2xl font-bold text-gray-400">{index + 1}</span>
                      </div>

                      <div
                        className="size-4 rounded-full ring-2 ring-white shadow"
                        style={{ backgroundColor: entry.familyMember.color }}
                      />

                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                          {entry.familyMember.name}
                          {season.archived && entry.familyMember.id === season.winnerId && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-800">
                              <Trophy className="size-3" />
                              Winner
                            </span>
                          )}
                          <RankChange change={rankChange} />
                        </h4>
                      </div>

                      <div className="text-right">
                        <div className="text-3xl font-bold text-gray-900">
                          {entry.totalPoints}
                        </div>
                        <div className="text-sm text-gray-500">points</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-500 mb-1">Total Players</div>
              <div className="text-2xl font-bold text-gray-900">{leaderboard.length}</div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-500 mb-1">Highest Score</div>
              <div className="text-2xl font-bold text-gray-900">{leader.totalPoints}</div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-500 mb-1">Average Score</div>
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(
                  leaderboard.reduce((sum, e) => sum + e.totalPoints, 0) / leaderboard.length
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
