
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
import axiosClient from '../utils/axiosClient';
import {
    CalendarDays,
    Clock3,
    Trophy,
    ArrowLeft,
    Lock,
    Play,
    CheckCircle2
} from 'lucide-react';

const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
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

function ContestDetails() {
    const { contestId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [contest, setContest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchContest = async () => {
            try {
                const { data } = await axiosClient.get('/contest');

                const selectedContest = data.contests?.find(
                    (item) => item._id === contestId
                );

                if (!selectedContest) {
                    setError('Contest not found.');
                    return;
                }

                setContest(selectedContest);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load contest details.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchContest();
    }, [contestId]);

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <span className="loading loading-spinner loading-lg text-primary"></span>
            </div>
        );
    }

    if (error || !contest) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
                <p className="text-error">{error || 'Contest not found.'}</p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        );
    }

    const isLive = contest.status === 'live';
    const isUpcoming = contest.status === 'upcoming';

    const difficultyCount = {
        easy: contest.questions.filter(q => q.difficulty === 'easy').length,
        medium: contest.questions.filter(q => q.difficulty === 'medium').length,
        hard: contest.questions.filter(q => q.difficulty === 'hard').length
    };

    const totalPoints = contest.questions.reduce(
        (sum, question) => sum + question.points,
        0
    );

    const handleStartContest = () => {
        if (isLive) {
            navigate(`/contest/${contest._id}/play`);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-7 pb-10">

            <button
                onClick={() =>  {
        navigate('/', {
            state: {
                activeSection: location.state?.fromSection || 'My Playgrounds'
            }
        });
    }}
                className="btn btn-ghost btn-sm"
            >
                <ArrowLeft size={17} />
                Back 
            </button>

            {/* Header */}
            <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-purple-700 text-white p-7 md:p-10">
                <div className="flex items-center gap-2 text-purple-200 mb-3">
                    <Trophy size={22} />
                    <span className="text-sm font-semibold uppercase tracking-wider">
                        CodePeak Arena
                    </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold">
                            {contest.title}
                        </h1>
                        <p className="text-purple-100/80 mt-2">
                            Challenge yourself and compete with other developers.
                        </p>
                    </div>

                    <span className={`badge badge-lg ${
                        isLive ? 'badge-success' :
                        isUpcoming ? 'badge-warning' : 'badge-neutral'
                    }`}>
                        {contest.status.toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="card bg-base-100 border border-base-300">
                    <div className="card-body flex-row items-center gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary">
                            <CalendarDays size={25} />
                        </div>
                        <div>
                            <p className="text-sm text-base-content/60">Contest Date</p>
                            <p className="font-semibold">{formatDate(contest.startTime)}</p>
                        </div>
                    </div>
                </div>

                <div className="card bg-base-100 border border-base-300">
                    <div className="card-body flex-row items-center gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary">
                            <Clock3 size={25} />
                        </div>
                        <div>
                            <p className="text-sm text-base-content/60">Contest Time (IST)</p>
                            <p className="font-semibold">
                                {formatTime(contest.startTime)} – {formatTime(contest.endTime)}
                            </p>
                            <p className="text-xs text-base-content/50">90 Minutes</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Question Distribution */}
            <section className="card bg-base-100 border border-base-300 shadow-sm">
                <div className="card-body">
                    <h2 className="text-xl font-bold">Contest Format</h2>
                    <p className="text-sm text-base-content/60">
                        This contest contains {contest.questions.length} questions.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                        {[
                            { name: 'Easy', count: difficultyCount.easy, points: 10, color: 'text-success' },
                            { name: 'Medium', count: difficultyCount.medium, points: 20, color: 'text-warning' },
                            { name: 'Hard', count: difficultyCount.hard, points: 30, color: 'text-error' }
                        ].map(item => (
                            <div key={item.name} className="rounded-xl bg-base-200/70 p-4 text-center">
                                <p className={`font-bold text-lg ${item.color}`}>{item.name}</p>
                                <p className="text-2xl font-bold mt-1">{item.count}</p>
                                <p className="text-xs text-base-content/50">Questions</p>
                                <p className="text-sm mt-1">{item.points} points each</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 p-4 rounded-xl bg-base-200/70 flex justify-between items-center">
                        <span className="font-semibold">Maximum Score</span>
                        <span className="font-bold text-primary">{totalPoints} Points</span>
                    </div>
                </div>
            </section>

            {/* Start Contest */}
            <div className="card bg-base-100 border border-base-300">
                <div className="card-body">
                    {isUpcoming ? (
                        <>
                            <div className="flex items-center gap-2 font-semibold">
                                <Lock size={19} className="text-warning" />
                                Contest has not started yet
                            </div>
                            <p className="text-sm text-base-content/60">
                                The Start Contest button will become available when the contest goes live.
                            </p>
                            <button className="btn btn-disabled w-full sm:w-auto" disabled>
                                <Lock size={17} />
                                Start Contest
                            </button>
                        </>
                    ) : isLive ? (
                        <>
                            <div className="flex items-center gap-2 font-semibold text-success">
                                <CheckCircle2 size={19} />
                                Contest is live!
                            </div>
                            <p className="text-sm text-base-content/60">
                                Join now. You will get only the remaining contest time.
                            </p>
                            <button
                                onClick={handleStartContest}
                                className="btn btn-primary w-full sm:w-auto"
                            >
                                <Play size={17} />
                                Start / Resume Contest
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="font-semibold">Contest has ended</p>
                            <p className="text-sm text-base-content/60">
                                Check the final leaderboard to see the results.
                            </p>
                            <button
                                onClick={() => navigate(`/contest/history/${contest.contestKey}/leaderboard`)}
                                className="btn btn-primary w-full sm:w-auto"
                            >
                                <Trophy size={17} />
                                View Leaderboard
                            </button>
                        </>
                    )}
                </div>
            </div>

        </div>
    );
}

export default ContestDetails;
