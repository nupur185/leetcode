import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from 'recharts';
import { ChartNoAxesCombined, CalendarDays, Activity , Trophy} from 'lucide-react';

function ProgressDashboard() {
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProgress = async () => {
            try {
                const { data } = await axiosClient.get('/user/progress');
                setProgress(data);
            } catch (error) {
                console.error('Progress fetch error:', error);
                setError('Unable to load your progress.');
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <span className="loading loading-spinner loading-lg text-emerald-600" />
            </div>
        );
    }

    if (error) {
        return <p className="text-error text-center py-10">{error}</p>;
    }

    const problemData = [
    { name: 'Solved', value: progress.problemStats.totalSolved },
    { name: 'Unsolved', value: progress.problemStats.totalUnsolved }
];

const COLORS = ['#10b981', '#64748b'];

const solvePercentage = progress.problemStats.totalProblems
    ? Math.round(
        (progress.problemStats.totalSolved /
        progress.problemStats.totalProblems) * 100
    )
    : 0;

const contestStreak = progress.streakStats.contestParticipationStreak ?? 0;
const contestStreakProgress = contestStreak % 28;
const daysRemaining = 28 - contestStreakProgress;

return (
    <div className="space-y-6">

        <div>
            <h2 className="text-2xl font-bold">Progress Dashboard</h2>
            <p className="text-sm text-base-content/60 mt-1">
                Track your coding journey and achievements.
            </p>
        </div>

        {/* Problem Solving Overview */}
        <section className="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-7">

            <div className="mb-6">
                <h3 className="text-lg font-bold">Problem Solving</h3>
                <p className="text-sm text-base-content/60">
                    Your overall problem-solving progress
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

                {/* Donut Chart */}
                <div className="h-64 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={problemData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={4}
                            >
                                {problemData.map((entry, index) => (
                                    <Cell
                                        key={entry.name}
                                        fill={COLORS[index]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-3xl font-bold">
                            {solvePercentage}%
                        </span>
                        <span className="text-xs text-base-content/60">
                            Completed
                        </span>
                    </div>
                </div>

                {/* Solved Count */}
                <div>
                    <div className="mb-6">
                        <p className="text-sm text-base-content/60">
                            Problems Solved
                        </p>
                        <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-4xl font-bold">
                                {progress.problemStats.totalSolved}
                            </span>
                            <span className="text-base-content/50">
                                / {progress.problemStats.totalProblems}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {Object.entries(progress.problemStats.difficulty).map(
                            ([level, stats]) => (
                                <div key={level}>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="capitalize font-medium">
                                            {level}
                                        </span>
                                        <span>
                                            {stats.solved} / {stats.total}
                                        </span>
                                    </div>

                                    <progress
                                        className={`progress w-full ${
                                            level === 'easy'
                                                ? 'progress-success'
                                                : level === 'medium'
                                                ? 'progress-warning'
                                                : 'progress-error'
                                        }`}
                                        value={stats.solved}
                                        max={stats.total || 1}
                                    />
                                </div>
                            )
                        )}
                    </div>
                </div>

            </div>
        </section>

        {/* Ranking and Contest Performance */}
<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

    {/* CodePeak Ranking */}
    {/* Profile Rank */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <h3 className="text-lg font-bold">Profile Rank</h3>
    <p className="text-sm text-base-content/60 mt-1">
        Based on your DSA problem-solving performance
    </p>

    <div className="mt-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
            <ChartNoAxesCombined size={32} className="text-emerald-500" />
        </div>

        <div>
            <p className="text-3xl font-bold">
                #{progress.rankingStats.profileRank ?? '--'}
            </p>
            <p className="text-sm text-base-content/60">Global Rank</p>
        </div>
    </div>
</section>

{/* Contest Rank */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <h3 className="text-lg font-bold">Contest Rank</h3>
    <p className="text-sm text-base-content/60 mt-1">
        Based on your combined performance across contests
    </p>

    <div className="mt-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
            <Trophy size={32} className="text-indigo-500" />
        </div>

        <div>
            <p className="text-3xl font-bold">
                #{progress.rankingStats.contestRank ?? '--'}
            </p>
            <p className="text-sm text-base-content/60">Global Rank</p>
        </div>
    </div>
</section>

    {/* Contest Performance */}
    <section className="bg-base-100 border border-base-300 rounded-2xl p-6">
        <h3 className="text-lg font-bold">Contest Performance</h3>
        <p className="text-sm text-base-content/60 mt-1">
            Your contest participation overview
        </p>

        <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-base-200 rounded-xl p-4">
                <p className="text-sm text-base-content/60">Attempted</p>
                <p className="text-3xl font-bold mt-1">
                    {progress.contestStats.totalAttempted}
                </p>
            </div>

            <div className="bg-base-200 rounded-xl p-4">
                <p className="text-sm text-base-content/60">Completed</p>
                <p className="text-3xl font-bold mt-1">
                    {progress.contestStats.totalCompleted}
                </p>
            </div>
        </div>

        <div className="mt-5 space-y-3">
            {['daily', 'weekly', 'biweekly', 'special'].map(type => (
                <div key={type} className="flex justify-between text-sm">
                    <span className="capitalize text-base-content/70">
                        {type} Contest
                    </span>
                    <span className="font-semibold">
                        {progress.contestStats[type]}
                    </span>
                </div>
            ))}
        </div>
    </section>



</div>

{/* Coins and Streak */}
<section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

    {/* Coin Balance */}
    <div className="bg-base-100 border border-base-300 rounded-2xl p-5">
        <p className="text-sm text-base-content/60">Coin Balance</p>
        <p className="text-3xl font-bold mt-2">
            {progress.coinStats.balance}
        </p>
    </div>

    {/* Total Orders */}
    <div className="bg-base-100 border border-base-300 rounded-2xl p-5">
        <p className="text-sm text-base-content/60">Total Orders</p>
        <p className="text-3xl font-bold mt-2">
            {progress.coinStats.totalOrders}
        </p>
    </div>

    {/* Current Streak */}
    <div className="bg-base-100 border border-base-300 rounded-2xl p-5">
        <p className="text-sm text-base-content/60">Current Streak</p>
        <p className="text-3xl font-bold mt-2">
            {progress.streakStats.currentStreak}
            <span className="text-sm font-medium ml-2 text-base-content/60">
                days
            </span>
        </p>
    </div>

    {/* Longest Streak */}
    <div className="bg-base-100 border border-base-300 rounded-2xl p-5">
        <p className="text-sm text-base-content/60">Longest Streak</p>
        <p className="text-3xl font-bold mt-2">
            {progress.streakStats.longestStreak}
            <span className="text-sm font-medium ml-2 text-base-content/60">
                days
            </span>
        </p>
    </div>

    {/* Contest Participation Streak */}
<div className="bg-base-100 border border-base-300 rounded-2xl p-5">
    <p className="text-sm text-base-content/60">
        Contest Participation Streak
    </p>

    <p className="text-3xl font-bold mt-2">
        {contestStreak}
        <span className="text-sm font-medium ml-2 text-base-content/60">
            days
        </span>
    </p>

    <div className="mt-4">
        <div className="flex justify-between text-xs mb-2">
            <span className="text-base-content/60">
                Next +50 coins
            </span>
            <span className="font-semibold">
                {contestStreakProgress}/28
            </span>
        </div>

        <progress
            className="progress progress-success w-full"
            value={contestStreakProgress}
            max={28}
        />

        <p className="text-xs text-base-content/50 mt-2">
            {daysRemaining} more consecutive days to earn 50 coins.
        </p>
    </div>
</div>

</section>

{/* Daily Activity Calendar */}
{/* Daily Activity Calendar */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
            <h3 className="text-lg font-bold">Daily Activity</h3>
            <p className="text-sm text-base-content/60 mt-1">
                Your coding activity over the last year
            </p>
        </div>

        <p className="text-sm font-semibold">
            {progress.dailyActivity.reduce(
                (total, day) => total + day.count, 0
            )} submissions
        </p>
    </div>

    {(() => {
        const months = [];

        progress.dailyActivity.forEach((day) => {
            const date = new Date(`${day.date}T00:00:00`);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

            let month = months.find(m => m.key === monthKey);

            if (!month) {
                month = {
                    key: monthKey,
                    name: date.toLocaleString('en', { month: 'short' }),
                    days: []
                };
                months.push(month);
            }

            month.days.push(day);
        });

        return (
            <div className="mt-6 overflow-x-auto pb-3">
                <div className="flex justify-between gap-3 min-w-[650px]">
                    {months.map((month) => (
                        <div key={month.key} className="flex-1 min-w-0">
                            <div className="flex flex-col items-center gap-1">
                                {month.days.map((day) => (
                                    <div
                                        key={day.date}
                                        title={`${day.date}: ${day.count} submissions`}
                                        className={`w-full aspect-square max-w-3 rounded-[3px] ${
                                            day.count === 0
                                                ? 'bg-base-300'
                                                : day.count <= 2
                                                ? 'bg-emerald-300'
                                                : day.count <= 5
                                                ? 'bg-emerald-500'
                                                : 'bg-emerald-700'
                                        }`}
                                    />
                                ))}
                            </div>

                            <p className="text-xs text-base-content/60 text-center mt-2">
                                {month.name}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        );
    })()}

    <div className="flex justify-end items-center gap-2 mt-2 text-xs text-base-content/60">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-base-300" />
        <div className="w-3 h-3 rounded-sm bg-emerald-300" />
        <div className="w-3 h-3 rounded-sm bg-emerald-500" />
        <div className="w-3 h-3 rounded-sm bg-emerald-700" />
        <span>More</span>
    </div>
</section>

{/* Submission Statistics */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <div>
        <h3 className="text-lg font-bold">Submission Statistics</h3>
        <p className="text-sm text-base-content/60 mt-1">
            Your overall coding submission performance
        </p>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">

        <div className="bg-base-200 rounded-xl p-4">
            <p className="text-sm text-base-content/60">Total Submissions</p>
            <p className="text-2xl font-bold mt-2">
                {progress.submissionStats.total}
            </p>
        </div>

        <div className="bg-base-200 rounded-xl p-4">
            <p className="text-sm text-base-content/60">Accepted</p>
            <p className="text-2xl font-bold text-emerald-500 mt-2">
                {progress.submissionStats.accepted}
            </p>
        </div>

        <div className="bg-base-200 rounded-xl p-4">
            <p className="text-sm text-base-content/60">Wrong Answers</p>
            <p className="text-2xl font-bold text-error mt-2">
                {progress.submissionStats.wrong}
            </p>
        </div>

        <div className="bg-base-200 rounded-xl p-4">
            <p className="text-sm text-base-content/60">Acceptance Rate</p>
            <p className="text-2xl font-bold mt-2">
                {progress.submissionStats.acceptanceRate}%
            </p>
        </div>

    </div>

    <div className="mt-6">
        <div className="flex justify-between text-sm mb-2">
            <span className="text-base-content/60">Accepted submissions</span>
            <span className="font-semibold">
                {progress.submissionStats.accepted} / {progress.submissionStats.total}
            </span>
        </div>

        <progress
            className="progress progress-success w-full"
            value={progress.submissionStats.accepted}
            max={progress.submissionStats.total || 1}
        />
    </div>
</section>

{/* Topic-wise Progress */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <div>
        <h3 className="text-lg font-bold">Topic-wise Progress</h3>
        <p className="text-sm text-base-content/60 mt-1">
            Track your problem-solving progress across DSA topics
        </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 mt-6">
        {progress.topicStats
            .sort((a, b) => b.total - a.total)
            .map((topic) => (
                <div key={topic.topic}>
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-medium capitalize">
                            {topic.topic.replaceAll('-', ' ')}
                        </span>

                        <span className="text-sm text-base-content/60">
                            {topic.solved}/{topic.total} ({topic.percentage}%)
                        </span>
                    </div>

                    <progress
                        className="progress progress-success w-full"
                        value={topic.solved}
                        max={topic.total || 1}
                    />
                </div>
            ))}
    </div>

    {progress.topicStats.length === 0 && (
        <p className="text-sm text-base-content/50 text-center py-8">
            No topic data available yet.
        </p>
    )}
</section>

{/* Recent Activity */}
<section className="bg-base-100 border border-base-300 rounded-2xl p-6">
    <div>
        <h3 className="text-lg font-bold">Recent Activity</h3>
        <p className="text-sm text-base-content/60 mt-1">
            Your latest code submissions
        </p>
    </div>

    <div className="mt-6 space-y-4">
        {progress.recentActivity.map((activity) => (
            <div
                key={activity._id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-base-300 last:border-0 pb-4 last:pb-0"
            >
                <div className="min-w-0">
                    <p className="font-semibold truncate">
                        {activity.problemId?.title || 'Deleted Problem'}
                    </p>

                    <p className="text-xs text-base-content/60 mt-1">
                        {activity.language?.toUpperCase()} ·{' '}
                        {new Date(activity.createdAt).toLocaleString()}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <span className="text-xs text-base-content/60">
                        {activity.runtime ?? '--'} ms
                    </span>

                    <span className={`badge ${
                        activity.status === 'accepted'
                            ? 'badge-success'
                            : 'badge-error'
                    }`}>
                        {activity.status}
                    </span>
                </div>
            </div>
        ))}
    </div>

    {progress.recentActivity.length === 0 && (
        <p className="text-sm text-base-content/50 text-center py-8">
            No submissions yet. Start solving problems!
        </p>
    )}
</section>

    </div>
);
}

export default ProgressDashboard;