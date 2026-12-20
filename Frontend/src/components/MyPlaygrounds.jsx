
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import axiosClient from '../utils/axiosClient';
import {
    CalendarDays,
    Clock3,
    Trophy,
    Medal,
    History,
    ArrowRight,
    RefreshCw,
    Gamepad2
} from 'lucide-react';

const contestThemes = {
    daily: {
        card: 'from-emerald-950 to-emerald-700',
        text: 'text-white',
        muted: 'text-emerald-100/80',
        icon: 'text-white',
        divider: 'border-white/15',
        Icon: CalendarDays
    },
    weekly: {
        card: 'from-amber-200 to-orange-300',
        text: 'text-amber-950',
        muted: 'text-amber-950/60',
        icon: 'text-amber-950',
        divider: 'border-amber-950/15',
        Icon: Trophy
    },
    biweekly: {
        card: 'from-indigo-950 to-purple-700',
        text: 'text-white',
        muted: 'text-purple-100/80',
        icon: 'text-white',
        divider: 'border-white/15',
        Icon: Medal
    }
};

const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata'
    });

const formatTime = (date) =>
    new Date(date).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
    });

function MyPlaygrounds() {
    const navigate = useNavigate();

    const [contests, setContests] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchPlaygroundData = async () => {
        try {
            setLoading(true);
            setError('');

            const [contestRes, historyRes] = await Promise.all([
                axiosClient.get('/contest'),
                axiosClient.get('/contest/my-history')
            ]);

            setContests(contestRes.data?.contests || []);
            setHistory(historyRes.data?.history || []);
        } catch (err) {
            console.error('My Playgrounds error:', err);
            setError(
                err.response?.data?.message ||
                'Unable to load playground data. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlaygroundData();
    }, []);

    const handleContestClick = (contest) => {
        navigate(`/contest/${contest._id}`, {
        state: { fromSection: 'My Playgrounds' }
    });
    };

    const handleHistoryClick = (item) => {
        navigate(`/contest/history/${item.contestKey}/my-result`);
    };

    if (loading) {
        return (
            <div className="w-full min-h-[50vh] flex flex-col items-center justify-center gap-3">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="text-base-content/60">Loading your playgrounds...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4">
                <p className="text-error text-center">{error}</p>
                <button
                    onClick={fetchPlaygroundData}
                    className="btn btn-primary btn-sm"
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 pb-10">

            {/* Header */}
            <div>
                <div className="flex items-center gap-2 text-primary mb-2">
                    <Gamepad2 size={24} />
                    <span className="text-sm font-semibold uppercase tracking-wider">
                        CodePeak Arena
                    </span>
                </div>

                <h1 className="text-3xl font-bold">My Playgrounds</h1>

                <p className="text-base-content/60 mt-2 max-w-2xl">
                    Participate in coding contests, challenge yourself and
                    track your competitive programming journey.
                </p>
            </div>

            {/* Available Contests */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold">Available Contests</h2>
                    <span className="badge badge-primary badge-outline">
                        {contests.length} Contests
                    </span>
                </div>

                {contests.length === 0 ? (
                    <div className="card bg-base-100 border border-base-300">
                        <div className="card-body items-center text-center py-10">
                            <CalendarDays size={32} className="text-base-content/40" />
                            <h3 className="font-semibold">No contests available</h3>
                            <p className="text-sm text-base-content/60">
                                Upcoming contests will appear here.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {contests.map((contest) => {
                            const type = contest.contestType?.toLowerCase();
                            const theme = contestThemes[type] || contestThemes.daily;
                            const Icon = theme.Icon;

                            return (
                                <div
                                    key={contest._id}
                                    className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.card} ${theme.text} shadow-sm hover:shadow-lg transition-all`}
                                >
                                    <Icon
                                        size={150}
                                        className={`absolute -right-4 -bottom-5 opacity-[0.08] ${theme.icon}`}
                                    />

                                    <div className="relative z-10 p-6 flex flex-col gap-4">
                                        <div className="flex items-center justify-between">
                                            <div className="p-3 rounded-xl bg-white/10">
                                                <Icon size={24} className={theme.icon} />
                                            </div>

                                            <span className="badge border-white/20 bg-white/10">
                                                {contest.status === 'live' ? 'LIVE' : 'UPCOMING'}
                                            </span>
                                        </div>

                                        <div>
                                            <h3 className="text-lg font-bold">
                                                {contest.title}
                                            </h3>
                                            <p className={`text-sm mt-1 ${theme.muted}`}>
                                                {type?.charAt(0).toUpperCase() + type?.slice(1)} Contest
                                            </p>
                                        </div>

                                        <div className="space-y-3 text-sm">
                                            <div className="flex items-center gap-3">
                                                <CalendarDays size={17} className={theme.muted} />
                                                <span>{formatDate(contest.startTime)}</span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Clock3 size={17} className={theme.muted} />
                                                <span>
                                                    {formatTime(contest.startTime)} – {formatTime(contest.endTime)} IST
                                                </span>
                                            </div>
                                        </div>

                                        <div className={`pt-3 border-t ${theme.divider} flex justify-between items-center`}>
                                            <span className={`text-sm ${theme.muted}`}>
                                                {contest.questions?.length || 0} Questions
                                            </span>

                                            <button
                                                onClick={() => handleContestClick(contest)}
                                                className={`text-sm font-semibold flex items-center gap-2 hover:gap-3 transition-all ${theme.text}`}
                                            >
                                                View Details
                                                <ArrowRight size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Contest History */}
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <History size={21} className="text-primary" />
                    <h2 className="text-xl font-bold">My Contest History</h2>
                </div>

                {history.length === 0 ? (
                    <div className="card bg-base-100 border border-base-300">
                        <div className="card-body items-center text-center py-10">
                            <Trophy size={32} className="text-base-content/40" />
                            <h3 className="font-semibold">No contest history yet</h3>
                            <p className="text-sm text-base-content/60">
                                Your completed contests and results will appear here.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl border border-base-300 bg-base-100">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Contest</th>
                                    <th>Date</th>
                                    <th>Score</th>
                                    <th>Rank</th>
                                    <th></th>
                                </tr>
                            </thead>

                            <tbody>
                                {history.map((item) => (
                                    <tr key={item.contestKey}>
                                        <td className="font-semibold">{item.title}</td>
                                        <td>{formatDate(item.endTime)}</td>
                                        <td>{item.score ?? 0}</td>
                                        <td>
                                            {item.rank ? `#${item.rank}` : '—'}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleHistoryClick(item)}
                                                className="btn btn-ghost btn-sm"
                                            >
                                                View Result
                                                <ArrowRight size={15} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </div>
    );
}

export default MyPlaygrounds;
