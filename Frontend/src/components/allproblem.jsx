
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import {
  LibraryBig,
  Swords,
  BookOpen,
  GraduationCap,
  Search,
  ArrowUpDown,
  SlidersHorizontal,
  Lock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Coins,
  Gift,
  Menu,
  X,
  Flame,
  Trophy,
  Sparkles,
  Shuffle,
  Code2,
  LogIn,
  RotateCcw,
} from "lucide-react";
import axiosClient from '../utils/axiosClient'


const API_BASE_URL = import.meta.env.VITE_API_URL || "";

const banners = [
  {
    tag: "CONTESTS",
    title: "Weekly Coding Challenges",
    description: "Test your skills. Compete. Improve.",
    accent: "from-emerald-950 to-emerald-700",
    icon: Trophy,
  },
  {
    tag: "LEVEL UP",
    title: "Unlock Your Full Potential",
    description: "Practice DSA and prepare for interviews.",
    accent: "from-amber-200 to-orange-300",
    icon: Sparkles,
  },
  {
    tag: "CODE ANYWHERE",
    title: "Your Coding Journey Starts Here",
    description: "Solve problems. Build consistency.",
    accent: "from-indigo-950 to-purple-800",
    icon: Code2,
  },
];

const difficulties = ["All", "Easy", "Medium", "Hard"];

function AllProblem() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All Topics");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();

  // Fetch publicly accessible question information
  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await axiosClient.get('/problem/getAllProblem');
      // if (!response.ok) {
      //   throw new Error(
      //     response.status === 404
      //       ? "No problems found."
      //       : "Unable to load problems."
      //   );
      // }
      
      // const data = await response.json();
// console.log("API DATA:", data);
// console.log("FIRST PROBLEM:", data[0]);
// console.log("TAGS:", data[0]?.tags);
// console.log("TAGS TYPE:", typeof data[0]?.tags);
// console.log("IS ARRAY:", Array.isArray(data[0]?.tags));

      if (!Array.isArray(data)) {
        throw new Error("Invalid response received from server.");
      }

      setProblems(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);


  const allTags = useMemo(() => {
  const tags = problems.flatMap((problem) => problem.tags || []
  );

    return [...new Set(tags.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [problems]);

  // Filter and sort questions
  const filteredProblems = useMemo(() => {
    let result = [...problems];

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((problem) =>
        problem.title?.toLowerCase().includes(query)
      );
    }



    if (selectedTag !== "All Topics") {
  result = result.filter((problem) => problem.tags?.includes(selectedTag)
      );
}

    if (selectedDifficulty !== "All") {
      result = result.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() ===
          selectedDifficulty.toLowerCase()
      );
    }

    if (sortBy === "title") {
  result.sort((a, b) =>
    (a.title || "").localeCompare(b.title || "")
  );
} else if (sortBy === "difficulty") {
  const order = {
    easy: 1,
    medium: 2,
    hard: 3,
  };

  result.sort((a, b) => {
    const difficultyA = order[a.difficulty?.toLowerCase()] || 4;
    const difficultyB = order[b.difficulty?.toLowerCase()] || 4;

    if (difficultyA !== difficultyB) {
      return difficultyA - difficultyB;
    }

    return (a.title || "").localeCompare(b.title || "");
  });
} else if (sortBy === "newest") {
  result.reverse();
}

    return result;
  }, [problems, search, selectedTag, selectedDifficulty, sortBy]);

  const handleProblemClick = (problemId) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    navigate(`/problem/${problemId}`);
  };

  const handleProtectedAction = (section, redirectTo = '/') => {
  if (!isAuthenticated) {
    setShowLoginModal(true);
    setMobileSidebar(false);
    return;
  }

  navigate(redirectTo, {
    state: section ? { activeSection: section } : undefined
  });
};

  const handleLogin = () => {
    setShowLoginModal(false);
    navigate("/login");
  };

  // Calendar calculations
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const changeMonth = (direction) => {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  };

  const isToday = (day) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const resetFilters = () => {
    setSearch("");
    setSelectedTag("All Topics");
    setSelectedDifficulty("All");
    setSortBy("default");
  };

  const difficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "text-emerald-600";
      case "medium":
        return "text-amber-500";
      case "hard":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-[#262626]">

      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-gray-200">
        <button onClick={() => setMobileSidebar(true)}>
          <Menu size={23} />
        </button>
        <h1 className="font-bold text-xl tracking-tight">
          CodePeak
        </h1>
        <button onClick={() => navigate("/login")}>
          <LogIn size={21} />
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* LEFT SIDEBAR */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[270px] bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-300 ${
            mobileSidebar
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div>
            <div className="h-[90px] px-8 flex items-center justify-between">
              <h1 className="text-[27px] font-extrabold tracking-tight text-[#222]">
                Code<span className="text-emerald-600">Peak</span>
              </h1>
              <button
                className="lg:hidden"
                onClick={() => setMobileSidebar(false)}
              >
                <X size={22} />
              </button>
            </div>

            <nav className="px-4 space-y-2">
              <div className="flex items-center gap-4 px-4 py-3 rounded-lg bg-gray-100 font-semibold">
                <LibraryBig size={21} />
                <span>Library</span>
              </div>

              <button 
              onClick={() => handleProtectedAction('Quest')}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition">
                <Swords size={21} />
                <span>Quest</span>
              </button>

              <button
              onClick={() => handleProtectedAction('Explore')}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition">
                <BookOpen size={21} />
                <span>Explore</span>
              </button>

              <button 
              onClick={() => handleProtectedAction('Study Plan')}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-gray-100 transition">
                <GraduationCap size={21} />
                <span>Study Plan</span>
              </button>
            </nav>
          </div>

          <div className="px-5 pb-9">
            {!isAuthenticated ? (
              <>
                <div className="border-t border-gray-200 mb-7" />
                <p className="text-center text-sm text-gray-500 leading-6 mb-5">
                  Sign in to view lists and
                  <br />
                  track your study progress.
                </p>

                <button
                  onClick={() => navigate("/login")}
                  className="mx-auto flex items-center gap-2 bg-[#222] hover:bg-black text-white rounded-full px-7 py-3 font-semibold transition"
                >
                  <LogIn size={17} />
                  Sign In
                </button>
              </>
            ) : (
              <div className="border-t border-gray-200 pt-5">
                <p className="text-sm text-gray-500 text-center">
                  Keep practicing and reach your goals!
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile overlay */}
        {mobileSidebar && (
          <div
            onClick={() => setMobileSidebar(false)}
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          />
        )}

        {/* CENTRAL CONTENT */}
        <main className="flex-1 min-w-0 px-5 md:px-7 xl:px-8 py-8">

          {/* PROMOTIONAL BANNERS */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-9">
            {banners.map((banner, index) => {
              const Icon = banner.icon;

              return (
                <div
                  key={banner.tag}
                  className={`relative overflow-hidden rounded-xl min-h-[155px] p-6 flex flex-col justify-between bg-gradient-to-br ${banner.accent} ${
                    index === 1 ? "text-[#653b16]" : "text-white"
                  }`}
                >
                  <div className="absolute -right-5 -bottom-9 opacity-10">
                    <Icon size={150} />
                  </div>

                  <span className="text-[10px] font-bold tracking-[2px] opacity-80">
                    {banner.tag}
                  </span>

                  <div className="relative z-10">
                    <h2 className="text-xl font-bold leading-tight mb-2">
                      {banner.title}
                    </h2>
                    <p className="text-xs opacity-80">
                      {banner.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* TOPIC FILTERS */}
          <section className="mb-7">
            <div className="flex items-center gap-3 overflow-x-auto pb-3 scrollbar-hide">
              <button
                onClick={() => setSelectedTag("All Topics")}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedTag === "All Topics"
                    ? "bg-[#252525] text-white"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                }`}
              >
                All Topics
              </button>

              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition ${
                    selectedTag === tag
                      ? "bg-[#252525] text-white"
                      : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </section>

          {/* SEARCH AND FILTER BAR */}
          <section className="border-b border-gray-200 pb-5 mb-5">

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex-1 min-w-[180px] relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search questions"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-100 rounded-full outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 rounded-full bg-gray-100 text-sm outline-none cursor-pointer"
              >
                <option value="default">Default order</option>
                <option value="title">Title: A to Z</option>
                <option value="difficulty">Difficulty</option>
                <option value="newest">Newest first</option>
              </select>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-3 rounded-full transition ${
                  showFilters
                    ? "bg-gray-800 text-white"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
                title="Filters"
              >
                <SlidersHorizontal size={19} />
              </button>

              <button
                onClick={resetFilters}
                className="p-3 rounded-full bg-gray-100 hover:bg-gray-200 transition"
                title="Reset filters"
              >
                <RotateCcw size={18} />
              </button>
            </div>

            {showFilters && (
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <span className="text-sm font-medium text-gray-500">
                  Difficulty:
                </span>

                {difficulties.map((difficulty) => (
                  <button
                    key={difficulty}
                    onClick={() => setSelectedDifficulty(difficulty)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                      selectedDifficulty === difficulty
                        ? "bg-gray-800 text-white border-gray-800"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    {difficulty}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between mt-5 text-sm">
              <p className="text-gray-500">
                <span className="font-semibold text-gray-800">
                  {filteredProblems.length}
                </span>{" "}
                Problems
              </p>

              <div className="flex items-center gap-2 text-gray-500">
                <span className="w-3 h-3 rounded-full border-2 border-gray-400" />
                {isAuthenticated ? "0 Solved" : "Sign in to track progress"}
                <Shuffle size={17} className="ml-2 cursor-pointer" />
              </div>
            </div>
          </section>

          {/* QUESTION LIST */}
          <section className="pb-10">

            {loading ? (
              <div className="flex justify-center items-center py-24">
                <span className="loading loading-spinner loading-lg text-emerald-600" />
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-red-500 mb-4">{error}</p>
                <button
                  onClick={fetchProblems}
                  className="px-5 py-2 rounded-full bg-gray-900 text-white text-sm"
                >
                  Try Again
                </button>
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <Search size={35} className="mx-auto mb-3 opacity-40" />
                <p className="font-semibold">No problems found</p>
                <p className="text-sm mt-1">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <div>
                {filteredProblems.map((problem, index) => (
                  <button
                    key={problem._id}
                    onClick={() => handleProblemClick(problem._id)}
                    className="w-full text-left flex items-center justify-between gap-3 px-4 md:px-5 py-[17px] rounded-lg hover:bg-gray-100 transition group"
                  >
                    <div className="flex items-center gap-3 md:gap-5 min-w-0">
                      <span className="text-gray-400 text-sm w-7 shrink-0">
                        {index + 1}.
                      </span>

                      <span className="font-medium text-[14px] md:text-[15px] text-[#252525] group-hover:text-emerald-700 truncate">
                        {problem.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 md:gap-8 shrink-0">
                      <span
                        className={`text-sm font-medium ${difficultyColor(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty}
                      </span>

                      <Lock
                        size={15}
                        className="text-gray-400"
                        strokeWidth={2.5}
                      />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="hidden xl:block w-[310px] shrink-0 px-5 py-8">

          {/* CALENDAR */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-7">

            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs text-gray-400 mb-1">
                  YOUR CODING JOURNEY
                </p>
                <h3 className="font-bold text-lg">Calendar</h3>
              </div>

              <CalendarDays className="text-emerald-600" size={23} />
            </div>

            <div className="flex justify-between items-center mb-5">
              <h4 className="font-semibold text-sm">
                {currentMonth.toLocaleString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h4>

              <div className="flex gap-2">
                <button
                  onClick={() => changeMonth(-1)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  onClick={() => changeMonth(1)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center mb-3">
              {["S", "M", "T", "W", "T", "F", "S"].map(
                (day, index) => (
                  <span
                    key={index}
                    className="text-xs text-gray-400 font-medium"
                  >
                    {day}
                  </span>
                )
              )}
            </div>

            <div className="grid grid-cols-7 gap-y-2 text-center">
              {calendarDays.map((day, index) => (
                <div key={index} className="flex justify-center">
                  {day ? (
                    <span
                      className={`w-8 h-8 flex items-center justify-center rounded-full text-xs ${
                        isToday(day)
                          ? "bg-emerald-600 text-white font-bold"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {day}
                    </span>
                  ) : (
                    <span className="w-8 h-8" />
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 mt-5 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Today's date</span>
                <span className="font-semibold">
                  {today.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* COINS */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">CodePeak Coins</h3>
              <Coins size={23} className="text-amber-500" />
            </div>

            <div className="bg-amber-50 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-amber-700 mb-1">
                  YOUR BALANCE
                </p>
                <p className="text-2xl font-bold text-amber-700">{isAuthenticated ? (user?.coin ?? 0) : 0}</p>
              </div>
              <Coins size={34} className="text-amber-500" />
            </div>

            <div className="flex items-center justify-between mt-5">
              <button 
              onClick={() => handleProtectedAction(null, '/redeem')}
              className="text-emerald-600 text-sm font-medium flex items-center gap-1 hover:underline">
                <Gift size={16} />
                Redeem
              </button>

              <button 
              onClick={() => handleProtectedAction(null, '/redeem')}
              className="text-gray-400 text-xs hover:text-gray-700">
                Rules
              </button>
            </div>
          </div>

          {/* DAILY MOTIVATION */}
          <div className="bg-gradient-to-br from-emerald-950 to-emerald-800 rounded-xl p-5 text-white">
            <div className="flex items-center gap-2 mb-3">
              <Flame size={20} className="text-amber-400" />
              <span className="font-semibold text-sm">
                Keep Your Streak Alive
              </span>
            </div>

            <p className="text-sm text-emerald-100 leading-6">
              Consistency is the key to mastering DSA. Solve a problem every day!
            </p>
          </div>
        </aside>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[400px] p-7 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-5">
              <Lock size={25} className="text-gray-700" />
            </div>

            <h2 className="text-xl font-bold mb-2">
              Sign in to continue
            </h2>

            <p className="text-gray-500 text-sm leading-6 mb-7">
              Please sign in to access this feature and continue your coding journey.
            </p>

            <button
              onClick={handleLogin}
              className="w-full bg-[#252525] hover:bg-black text-white rounded-full py-3 font-semibold transition"
            >
              Sign In
            </button>

            <button
              onClick={() => setShowLoginModal(false)}
              className="w-full mt-3 py-3 text-gray-500 hover:text-gray-800 text-sm font-medium"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AllProblem;
