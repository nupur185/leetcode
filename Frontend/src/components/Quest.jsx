
import React from 'react';
import {
  CalendarDays,
  Clock3,
  Trophy,
  Target,
  ShieldCheck,
  Code2,
  Medal,
  Timer,
  CheckCircle2,
} from 'lucide-react';

const contests = [
  {
    title: 'Daily Contest',
    description: 'Sharpen your coding skills every day.',
    schedule: 'Every Day',
    time: '6:00 PM – 7:30 PM IST',
    duration: '90 Minutes',
    icon: CalendarDays,
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    title: 'Weekly Contest',
    description: 'Challenge yourself with weekly problems.',
    schedule: 'Every Sunday',
    time: '9:00 AM – 10:30 AM IST',
    duration: '90 Minutes',
    icon: Trophy,
    color: 'text-warning',
    bg: 'bg-warning/10',
  },
  {
    title: 'Biweekly Contest',
    description: 'Compete in our biweekly coding challenge.',
    schedule: 'Alternate Saturdays',
    time: '8:00 PM – 9:30 PM IST',
    duration: '90 Minutes',
    firstContest: 'First contest: 19 December 2026',
    icon: Medal,
    color: 'text-secondary',
    bg: 'bg-secondary/10',
  },
];

const scoring = [
  { difficulty: 'Easy', points: 10, color: 'text-success' },
  { difficulty: 'Medium', points: 20, color: 'text-warning' },
  { difficulty: 'Hard', points: 30, color: 'text-error' },
];

const rules = [
  'Each contest consists of 4 questions: 2 Easy, 1 Medium and 1 Hard.',
  'You can solve questions in any order.',
  'There is no penalty for incorrect submissions.',
  'Only one attempt is allowed per user in each contest.',
  'The contest follows a fixed global timer. Joining late gives you only the remaining time.',
  'You can leave or refresh the page and resume your existing attempt. Your progress and code will be saved.',
  'Click Submit Test to finish your contest manually.',
  'Any unsubmitted attempt will be automatically submitted when the contest ends.',
  'Hidden test cases will never be revealed.',
  'Do not share contest solutions while the contest is running. Participate honestly.',
];

function Quest() {
  return (
    <div className="w-full space-y-8 pb-10">

      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary">
          <Trophy size={24} />
          <span className="text-sm font-semibold uppercase tracking-wider">
            CodePeak Arena
          </span>
        </div>

        <h1 className="text-3xl font-bold">Contests & Quests</h1>

        <p className="text-base-content/60 max-w-2xl">
          Challenge yourself, improve your problem-solving skills and
          compete with other developers through regular coding contests.
        </p>
      </div>

      {/* Contest Cards */}
      
<section>
  <h2 className="text-xl font-bold mb-4">Available Contests</h2>

  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
    {contests.map((contest) => {
      const Icon = contest.icon;

      const theme =
        contest.title === 'Daily Contest'
          ? {
              card: 'from-emerald-950 to-emerald-700',
              text: 'text-white',
              muted: 'text-emerald-100/80',
              icon: 'text-white',
              divider: 'border-white/15',
            }
          : contest.title === 'Weekly Contest'
          ? {
              card: 'from-amber-200 to-orange-300',
              text: 'text-amber-950',
              muted: 'text-amber-950/60',
              icon: 'text-amber-950',
              divider: 'border-amber-950/15',
            }
          : {
              card: 'from-indigo-950 to-purple-700',
              text: 'text-white',
              muted: 'text-purple-100/80',
              icon: 'text-white',
              divider: 'border-white/15',
            };

      return (
        <div
          key={contest.title}
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.card} ${theme.text} shadow-sm hover:shadow-lg transition-all`}
        >
          {/* Decorative background icon */}
          <Icon
            size={150}
            className={`absolute -right-4 -bottom-5 opacity-[0.08] ${theme.icon}`}
          />

          <div className="relative z-10 p-6 flex flex-col gap-4">

            <div className="flex items-center justify-between">
              <div className="p-3 rounded-xl bg-white/10">
                <Icon size={24} className={theme.icon} />
              </div>

              <span className={`badge border-white/20 bg-white/10 ${theme.text}`}>
                90 Minutes
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold">
                {contest.title}
              </h3>
              <p className={`text-sm mt-1 ${theme.muted}`}>
                {contest.description}
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <CalendarDays size={17} className={theme.muted} />
                <span>{contest.schedule}</span>
              </div>

              <div className="flex items-center gap-3">
                <Clock3 size={17} className={theme.muted} />
                <span>{contest.time}</span>
              </div>

              {contest.firstContest && (
                <p className={`text-xs ${theme.muted}`}>
                  {contest.firstContest}
                </p>
              )}
            </div>

            <div className={`pt-3 border-t ${theme.divider} flex justify-between items-center`}>
              <span className={`text-sm ${theme.muted}`}>
                4 Questions
              </span>

              <span className={`text-sm font-semibold ${theme.text}`}>
                View Details
              </span>
            </div>

          </div>
        </div>
      );
    })}
  </div>
</section>


      {/* Contest Format */}
      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Target className="text-primary" size={22} />
            </div>
            <h2 className="text-xl font-bold">Contest Format</h2>
          </div>

          <p className="text-sm text-base-content/60">
            Every contest contains four questions with the following
            difficulty distribution.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
            {scoring.map((item) => (
              <div
                key={item.difficulty}
                className="rounded-xl bg-base-200/70 p-4 text-center"
              >
                <p className={`font-bold text-lg ${item.color}`}>
                  {item.difficulty}
                </p>
                <p className="text-2xl font-bold mt-1">
                  {item.points} <span className="text-sm font-medium">pts</span>
                </p>
                <p className="text-xs text-base-content/50 mt-1">
                  1 Question
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 rounded-xl bg-base-200/70">
            <div className="flex items-center gap-2 mb-2">
              <Trophy size={18} className="text-warning" />
              <span className="font-semibold">Leaderboard Ranking</span>
            </div>
            <p className="text-sm text-base-content/70">
              Participants are ranked by their total score. In case of a tie,
              the participant with the lower finish time gets the higher rank.
            </p>
          </div>
        </div>
      </section>

      {/* Rules */}
      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-success/10">
              <ShieldCheck className="text-success" size={22} />
            </div>
            <h2 className="text-xl font-bold">Contest Rules & Guidelines</h2>
          </div>

          <div className="space-y-4 mt-3">
            {rules.map((rule, index) => (
              <div key={index} className="flex items-start gap-3">
                <CheckCircle2
                  size={18}
                  className="text-success mt-0.5 shrink-0"
                />
                <p className="text-sm text-base-content/75">
                  {rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fair Play */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
        <Code2 size={22} className="text-primary shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold">Code. Compete. Improve.</h3>
          <p className="text-sm text-base-content/60 mt-1">
            Every contest is an opportunity to learn something new.
            Stay consistent and keep improving with CodePeak!
          </p>
        </div>
      </div>

    </div>
  );
}

export default Quest;
