
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import axiosClient from '../utils/axiosClient';
import { Trophy, Medal, ArrowLeft, Users, Coins } from 'lucide-react';

function ContestLeaderboard() {
    const { contestKey } = useParams();
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await axiosClient.get(
                    `/contest/history/${contestKey}/leaderboard`
                );
                setData(response.data);
            } catch (err) {
                console.error('Leaderboard error:', err);
                setError(
                    err.response?.data?.message ||
                    'Unable to load leaderboard.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [contestKey]);

    if (loading) {
        return (
            <div className="min-h-[50vh] flex justify-center items-center">
                <span className="loading loading-spinner loading-lg text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[50vh] flex flex-col justify-center items-center gap-4">
                <p className="text-error">{error}</p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        );
    }

    const { contest, leaderboard, totalParticipants } = data;
    const rankRewards = {
    1: 100,
    2: 75,
    3: 50
};

    return (
        <div className="w-full max-w-5xl mx-auto py-8 space-y-7">

            <button
                onClick={() => navigate(-1)}
                className="btn btn-ghost btn-sm"
            >
                <ArrowLeft size={16} />
                Back
            </button>

            <div className="text-center space-y-3">
                <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-primary/10">
                        <Trophy size={42} className="text-primary" />
                    </div>
                </div>

                <h1 className="text-3xl font-bold">Final Leaderboard</h1>
                <h2 className="text-lg font-semibold">{contest.title}</h2>

                <div className="flex justify-center items-center gap-2 text-sm text-base-content/60">
                    <Users size={17} />
                    {totalParticipants} Participants
                </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-base-300 bg-base-100">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Username</th>
                            <th>Score</th>
                            <th>Finish Time</th>
                            <th>Coins Earned</th>
                            <th>Submission</th>
                        </tr>
                    </thead>

                    <tbody>
                        {leaderboard.map((player) => (
                            <tr key={player.user}>
                                <td className="font-bold">
                                    {player.rank === 1 ? (
                                        <span className="flex items-center gap-2 text-warning">
                                            <Medal size={19} /> #1
                                        </span>
                                    ) : (
                                        `#${player.rank}`
                                    )}
                                </td>

                                <td className="font-semibold">
                                    {player.username}
                                </td>

                                <td>{player.score}</td>

                                <td>
                                    {Math.floor(player.finishTime / 60)}m{' '}
                                    {player.finishTime % 60}s
                                </td>

                                <td>
    {rankRewards[player.rank] ? (
        <span className="flex items-center gap-1 text-success font-semibold">
            <Coins size={16} />
            +{rankRewards[player.rank]}
        </span>
    ) : (
        <span className="text-base-content/50">—</span>
    )}
</td>

                                <td>
                                    <span className={`badge ${
                                        player.submissionType === 'auto'
                                            ? 'badge-warning'
                                            : 'badge-success'
                                    }`}>
                                        {player.submissionType}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {leaderboard.length === 0 && (
                    <p className="text-center py-8 text-base-content/60">
                        No participants found.
                    </p>
                )}
            </div>
        </div>
    );
}

export default ContestLeaderboard;
