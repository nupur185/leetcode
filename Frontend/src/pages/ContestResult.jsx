
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router';
import axiosClient from '../utils/axiosClient';
import {
    Trophy,
    Medal,
    Clock3,
    Users,
    ArrowLeft,
    ArrowRight,
    CalendarDays
} from 'lucide-react';

function ContestResult() {
    const { contestKey } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchResult = async () => {
            try {
                const response = await axiosClient.get(
                    `/contest/history/${contestKey}/my-result`
                );

                setData(response.data);
            } catch (err) {
                console.error('Contest result error:', err);
                setError(
                    err.response?.data?.message ||
                    'Unable to load contest result.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResult();
    }, [contestKey]);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Kolkata'
        });

    const formatDuration = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        return [
            hrs > 0 ? `${hrs}h` : null,
            mins > 0 ? `${mins}m` : null,
            `${secs}s`
        ].filter(Boolean).join(' ');
    };

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <span className="loading loading-spinner loading-lg text-primary" />
            </div>
        );
    }

    if (error || !data?.participated) {
        return (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
                <p className="text-error">
                    {error || 'You did not participate in this contest.'}
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="btn btn-primary btn-sm"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    const { contest, result, totalParticipants } = data;

    return (
        <div className="w-full max-w-4xl mx-auto py-8 space-y-8">

            <button
                onClick={() =>   {
        navigate('/', {
            state: {
                activeSection: location.state?.fromSection || 'My Playgrounds'
            }});
        }}
                className="btn btn-ghost btn-sm"
            >
                <ArrowLeft size={16} />
                My Playgrounds
            </button>

            <div className="text-center space-y-3">
                <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-primary/10">
                        <Trophy size={42} className="text-primary" />
                    </div>
                </div>

                <h1 className="text-3xl font-bold">Contest Completed!</h1>

                <p className="text-base-content/60">
                    {contest.title}
                </p>

                <span className="badge badge-primary badge-outline">
                    {contest.contestType} Contest
                </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div className="card bg-base-100 border border-base-300">
                    <div className="card-body items-center text-center">
                        <Medal size={30} className="text-warning" />
                        <p className="text-sm text-base-content/60">Your Rank</p>
                        <h2 className="text-4xl font-bold">
                            #{result.rank}
                        </h2>
                    </div>
                </div>

                <div className="card bg-base-100 border border-base-300">
                    <div className="card-body items-center text-center">
                        <Trophy size={30} className="text-primary" />
                        <p className="text-sm text-base-content/60">Your Score</p>
                        <h2 className="text-4xl font-bold">
                            {result.score}
                        </h2>
                    </div>
                </div>

            </div>

            <div className="card bg-base-100 border border-base-300">
                <div className="card-body gap-5">
                    <h2 className="font-bold text-lg">Performance Details</h2>

                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-base-content/60">
                            <Users size={18} />
                            Total Participants
                        </span>
                        <span className="font-semibold">{totalParticipants}</span>
                    </div>

                    <div className="divider my-0" />

                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-base-content/60">
                            <Clock3 size={18} />
                            Finish Time
                        </span>
                        <span className="font-semibold">
                            {formatDuration(result.finishTime)}
                        </span>
                    </div>

                    <div className="divider my-0" />

                    <div className="flex justify-between items-center">
                        <span className="flex items-center gap-2 text-base-content/60">
                            <CalendarDays size={18} />
                            Contest Date
                        </span>
                        <span className="font-semibold">
                            {formatDate(contest.startTime)}
                        </span>
                    </div>

                    <div className="divider my-0" />

                    <div className="flex justify-between items-center">
                        <span className="text-base-content/60">Submission Type</span>
                        <span className={`badge ${
                            result.submissionType === 'auto'
                                ? 'badge-warning'
                                : 'badge-success'
                        }`}>
                            {result.submissionType === 'auto' ? 'Auto Submitted' : 'Manual'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex justify-center">
                <button
                    onClick={() => navigate(
                        `/contest/history/${contestKey}/leaderboard`
                    )}
                    className="btn btn-primary"
                >
                    View Leaderboard
                    <ArrowRight size={17} />
                </button>
            </div>

        </div>
    );
}

export default ContestResult;
