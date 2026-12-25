
import { useEffect, useMemo, useState, useRef } from 'react';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  Menu,
  X,
  LibraryBig,
  Swords,
  BookOpen,
  GraduationCap,
  List,
  Star,
  NotebookPen,
  ChartNoAxesCombined,
  Coins,
  FlaskConical,
  ClipboardList,
  TerminalSquare,
  Settings,
  Sun,
  LogOut,
  UserRound,
  // ChevronRight,
  Search,
  Lock,
  Check,
  // Gift,
  // SlidersHorizontal,
  RotateCcw,
  Package,
  ShoppingBag,
} from 'lucide-react';
import Notes from '../components/Notes';

import axiosClient from '../utils/axiosClient';
import { logoutUser, toggleFavourite } from '../authSlice';
import ThemeToggle from '../components/ThemeToggle';
import { useNavigate, useLocation } from 'react-router';
import Quest from '../components/Quest';
import MyPlaygrounds from '../components/MyPlaygrounds';
import ProgressDashboard from '../components/ProgressDashboard';

function Homepage() {
  const dispatch = useDispatch();
  const navigate= useNavigate();
  const location = useLocation();
  const notesSaveRef = useRef(null);
  const { user, checkIn  } = useSelector((state) => state.auth);
  const favouriteIds = useMemo(
  () => new Set((user?.favourites || []).map(id => id.toString())),
  [user?.favourites]
);

const isFavourite = (id) => favouriteIds.has(id.toString());

const handleFavourite = async (problemId) => {
  try {
    await axiosClient.post(`/problem/favourite/${problemId}`);
    dispatch(toggleFavourite(problemId));
  } catch (error) {
    console.error('Error updating favourite:', error);
  }
};
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [showCheckInReward, setShowCheckInReward] = useState(false);

  const [mobileSidebar, setMobileSidebar] = useState(false);
  // const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedTag, setSelectedTag] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [status, setStatus] = useState('all');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(
    location.state?.activeSection || 'All Questions'
);
const [orders, setOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(false);
const [ordersError, setOrdersError] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
  if (checkIn?.checkedIn) {
    setShowCheckInReward(true);
  }
}, [checkIn]);

  // Fetch all problems
  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError('');

      const { data } = await axiosClient.get('/problem/getAllProblem');

      if (!Array.isArray(data)) {
        throw new Error('Invalid response received from server.');
      }

      setProblems(data);
    } catch (error) {
      console.error('Error fetching problems:', error);
      setError('Unable to load problems. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch solved problems
  const fetchSolvedProblems = async () => {
    try {
      const { data } = await axiosClient.get(
        '/problem/problemSolvedByUser'
      );

      // setSolvedProblems(data?.problemSolved || []);
    setSolvedProblems(
      Array.isArray(data?.problemSolved)
        ? data.problemSolved
        : []
    );
    } catch (error) {
      console.error('Error fetching solved problems:', error);
      setSolvedProblems([]);
    }
  };

  useEffect(() => {
  if (activeSection !== 'Orders') return;

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      setOrdersError('');

      const { data } = await axiosClient.get('/store/my-orders');

      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrdersError('Failed to load your orders.');
    } finally {
      setOrdersLoading(false);
    }
  };

  fetchOrders();
}, [activeSection]);

  useEffect(() => {
    fetchProblems();

    if (user) {
      fetchSolvedProblems();
    } else {
      setSolvedProblems([]);
    }
  }, [user]);

  // Logout
  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  // Solved problem IDs
  const solvedIds = useMemo(
    () => new Set(solvedProblems.map((problem) => problem._id)),
    [solvedProblems]
  );

  // Extract tags from comma-separated strings
const allTags = useMemo(() => {
  const tags = problems.flatMap((problem) =>
    Array.isArray(problem.tags) ? problem.tags : []
  );

  return [...new Set(tags.filter(Boolean))].sort();
}, [problems]);



  // Filter and sort problems
  const filteredProblems = useMemo(() => {
    let result = [...problems];

    if (activeSection === 'Favourites') {
  result = result.filter(problem => favouriteIds.has(problem._id));
}
    if (activeSection === 'My Lists' || status === 'solved') {
      result = result.filter((problem) => solvedIds.has(problem._id));
    }

    if (selectedDifficulty !== 'all') {
      result = result.filter(
        (problem) =>
          problem.difficulty?.toLowerCase() === selectedDifficulty
      );
    }

    if (selectedTag !== 'all') {
      result = result.filter(
        (problem) =>
          problem.tags?.includes(selectedTag)
      );
    }

    if (search.trim()) {
      result = result.filter((problem) =>
        problem.title?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sortBy === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'difficulty') {
      const order = { easy: 1, medium: 2, hard: 3 };

      result.sort(
        (a, b) =>
          (order[a.difficulty?.toLowerCase()] || 4) -
          (order[b.difficulty?.toLowerCase()] || 4)
      );
    } else if (sortBy === 'newest') {
      result.sort((a, b) =>
    b._id.localeCompare(a._id)
  );
    }

    return result;
  }, [
    problems,
    solvedIds,
    activeSection,
    status,
    selectedDifficulty,
    selectedTag,
    search,
    sortBy,
    favouriteIds
  ]);

  // Reset filters
  const resetFilters = () => {
    setSearch('');
    setSortBy('default');
    setSelectedTag('all');
    setSelectedDifficulty('all');
    setStatus('all');
  };

  // Sidebar navigation
  const handleSectionChange = async (section) => {
     // Save pending Notes changes before leaving Notes
  if (activeSection === 'Notes' && section !== 'Notes') {
    if (notesSaveRef.current) {
      const success = await notesSaveRef.current();

      if (!success) return;
    }
  }
    setActiveSection(section);
    setMobileSidebar(false);
    resetFilters();

    if (section === 'All Questions') {
      setStatus('all');
    }

    if (section === 'My Lists') {
      setStatus('solved');
    }
  };

  const isSolved = (id) => solvedIds.has(id);

  const isProblemSection =
    activeSection === 'All Questions' || activeSection === 'My Lists' || activeSection === 'Favourites';

  return (
    <div className="min-h-screen bg-base-200 text-base-content">

      <div className="flex min-h-screen">

        {/* LEFT SIDEBAR */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[270px]
          bg-base-100 border-r border-base-300 flex flex-col justify-between
          transition-transform duration-300 ${
            mobileSidebar
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div>
            {/* LOGO */}
            <div className="h-[90px] px-7 flex items-center justify-between">
              <NavLink to="/" className="text-[27px] font-extrabold tracking-tight">
                Code<span className="text-emerald-600">Peak</span>
              </NavLink>

              <button
                className="lg:hidden btn btn-ghost btn-sm btn-circle"
                onClick={() => setMobileSidebar(false)}
              >
                <X size={22} />
              </button>
            </div>

            {/* SIDEBAR LINKS */}
            <nav className="px-4 space-y-2">

              <button
                onClick={() => handleSectionChange('All Questions')}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition ${
                  activeSection === 'All Questions'
                    ? 'bg-base-200 font-semibold'
                    : 'hover:bg-base-200'
                }`}
              >
                <LibraryBig size={21} />
                <span>Library</span>
              </button>

              <button
                onClick={() => handleSectionChange('Quest')}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                  activeSection === 'Quest' ? 'bg-base-200 font-semibold' : ''
                }`}
              >
                <Swords size={21} />
                <span>Quest</span>
              </button>

              <button
                onClick={() => handleSectionChange('Explore')}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                  activeSection === 'Explore' ? 'bg-base-200 font-semibold' : ''
                }`}
              >
                <BookOpen size={21} />
                <span>Explore</span>
              </button>

              <button
                onClick={() => handleSectionChange('Study Plan')}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                  activeSection === 'Study Plan' ? 'bg-base-200 font-semibold' : ''
                }`}
              >
                <GraduationCap size={21} />
                <span>Study Plan</span>
              </button>

              <div className="border-t border-base-300 my-4" />

              <button
                onClick={() => handleSectionChange('All Questions')}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition ${
                  activeSection === 'All Questions'
                    ? 'bg-base-200 font-semibold'
                    : ''
                }`}
              >
                <List size={21} />
                <span>All Questions</span>
              </button>

            </nav>
          </div>

          {/* SIDEBAR BOTTOM */}
          <div className="px-5 pb-9">
            <div className="border-t border-base-300 pt-5">
              <p className="text-sm text-base-content/60 text-center leading-6">
                Keep practicing and reach your goals!
              </p>
            </div>
          </div>
        </aside>

        {/* MOBILE OVERLAY */}
        {mobileSidebar && (
          <div
            onClick={() => setMobileSidebar(false)}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          />
        )}

        {/* MAIN AREA */}
        <div className="flex-1 min-w-0">

          {/* TOP NAVBAR */}
          <nav className="navbar bg-base-100 border-b border-base-300 px-3 sm:px-5 lg:px-7 sticky top-0 z-30">

            <div className="flex items-center gap-3 flex-1 min-w-0">

              <button
                onClick={() => setMobileSidebar(true)}
                className="btn btn-ghost btn-circle lg:hidden"
              >
                <Menu size={22} />
              </button>

              <NavLink
                to="/"
                className="lg:hidden text-xl font-extrabold tracking-tight"
              >
                Code<span className="text-emerald-600">Peak</span>
              </NavLink>

              <span className="hidden lg:block text-sm text-base-content/60">
                Welcome back, {user?.firstName || 'User'}!
              </span>
            </div>
{/* COIN BALANCE */}
<div className="flex max-[440px]:hidden items-center gap-1.5 px-3 py-2 rounded-full bg-amber-500/10 text-amber-600">
  <Coins size={18} />
  <span className="font-semibold text-sm">
    {user?.coin ?? 0}
  </span>
</div>

{/* CURRENT STREAK */}
<div className="flex max-[440px]:hidden items-center gap-1.5 px-3 py-2 rounded-full bg-orange-500/10 text-orange-500 ml-2">
  <span className="text-base">🔥</span>
  <span className="font-semibold text-sm">
    {user?.currentStreak ?? 0}
  </span>
</div>
            <div className="flex items-center gap-2 sm:gap-4">

              <NavLink
                to="/payment"
                className="btn btn-ghost btn-sm sm:btn-md"
              >
                Donate
              </NavLink>

              {/* PROFILE DROPDOWN */}
              <div
  className="dropdown dropdown-end dropdown-bottom max-[440px]:relative"
  onClick={(e) => {
    if (e.target.closest('button, a')) {
      setTimeout(() => {
        document.activeElement?.blur();
      }, 0);
    }
  }}
>
                <button
                  tabIndex={0}
                  className="btn btn-ghost btn-circle sm:btn-square sm:w-auto sm:px-3"
                  title="Profile"
                >
                  <div className="w-9 h-9 max-[440px]:w-11 max-[440px]:h-11 rounded-full bg-base-300 flex items-center justify-center font-bold text-lg">
                    {user?.firstName?.charAt(0)?.toUpperCase() || (
                      <UserRound size={21} />
                    )}
                  </div>

                  <span className="hidden sm:block">
                    {user?.firstName}
                  </span>
                </button>

                <div
                  tabIndex={0}
                  className="dropdown-content z-[60] mt-3 w-[min(370px,calc(100vw-24px))] bg-base-100 rounded-2xl shadow-xl border border-base-300 p-4"
                >

                  {/* PROFILE HEADER */}
                  <div className="flex items-center gap-3 p-2 mb-3">
                    <div className="w-14 h-14 rounded-full bg-base-300 flex items-center justify-center">
                      <UserRound size={34} className="text-base-content/60" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold truncate">
                        {user?.firstName || 'User'}
                        {user?.lastName ? ` ${user.lastName}` : ''}
                      </h3>

                      <p className="text-xs text-amber-600 mt-1">
                        Access all CodePeak features!
                      </p>
                    </div>
                  </div>

                  {/* FEATURE TILES */}
                  <div className="grid grid-cols-3 gap-2 mb-4">

                    <button
                      onClick={() => handleSectionChange('My Lists')}
                      className="bg-base-200 hover:bg-base-300 rounded-xl p-3 flex flex-col items-center gap-2 transition"
                    >
                      <List size={27} className="text-emerald-600" />
                      <span className="text-xs">My Lists</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('Favourites')}
                      className="bg-base-200 hover:bg-base-300 rounded-xl p-3 flex flex-col items-center gap-2 transition"
                    >
                      <Star size={27} className="text-amber-500" />
                      <span className="text-xs">Favourites</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('Notes')}
                      className="bg-base-200 hover:bg-base-300 rounded-xl p-3 flex flex-col items-center gap-2 transition"
                    >
                      <NotebookPen size={27} className="text-blue-500" />
                      <span className="text-xs">Notes</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('Progress')}
                      className="bg-base-200 hover:bg-base-300 rounded-xl p-3 flex flex-col items-center gap-2 transition"
                    >
                      <ChartNoAxesCombined size={27} className="text-green-500" />
                      <span className="text-xs">Progress Dashboard</span>
                    </button>

                    <button
                      onClick={() => navigate('/redeem')}
                      className="bg-base-200 hover:bg-base-300 rounded-xl p-3 flex flex-col items-center gap-2 transition"
                    >
                      <Coins size={27} className="text-amber-500" />
                      <span className="text-xs">Points</span>
                    </button>

                  </div>

                  <div className="border-t border-base-300 my-2" />

                  {/* OTHER MENU ITEMS */}
                  <div className="space-y-1">

                    <button
                      onClick={() => handleSectionChange('Try New Features')}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-base-200 transition text-left"
                    >
                      <FlaskConical size={19} className="text-base-content/60" />
                      <span className="text-sm flex-1">Try New Features</span>
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                    </button>

                    <button
                      onClick={() => handleSectionChange('Orders')}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-base-200 transition text-left"
                    >
                      <ClipboardList size={19} className="text-base-content/60" />
                      <span className="text-sm">Orders</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('My Playgrounds')}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-base-200 transition text-left"
                    >
                      <TerminalSquare size={19} className="text-base-content/60" />
                      <span className="text-sm">My Playgrounds</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('Settings')}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-base-200 transition text-left"
                    >
                      <Settings size={19} className="text-base-content/60" />
                      <span className="text-sm">Settings</span>
                    </button>

                    <div className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-base-200 transition">
                      <div className="flex items-center gap-3">
                        <Sun size={19} className="text-base-content/60" />
                        <span className="text-sm">Appearance</span>
                      </div>
                      <ThemeToggle />
                    </div>

                    {user?.role === 'admin' && (
                      <NavLink
                        to="/admin"
                        className="flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-base-200 transition"
                      >
                        <Settings size={19} />
                        <span className="text-sm">Admin Dashboard</span>
                      </NavLink>
                    )}

                    <div className="border-t border-base-300 my-2" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-red-500/10 text-red-500 transition text-left"
                    >
                      <LogOut size={19} />
                      <span className="text-sm">Sign Out</span>
                    </button>

                  </div>
                </div>

                              {/* MOBILE COINS & STREAK */}
<div className="hidden max-[440px]:flex absolute top-[70px] left-0 -translate-x-1/2 z-10 items-center gap-1.5 pointer-events-none">
<div className="flex items-center gap-1 px-1 py-1 rounded-lg bg-amber-500/10 text-amber-600">
    <Coins size={12} />
    <span className="text-[12px] font-bold">
      {user?.coin ?? 0}
    </span>
  </div>

  <div className="flex items-center gap-1 px-1 py-1 rounded-lg bg-red-700/9 text-red-700">
    <span className="text-xs">🔥</span>
    <span className="text-[12px] font-bold">
      {user?.currentStreak ?? 0}
    </span>
  </div>
</div>
              </div>

            </div>
          </nav>
{showCheckInReward && checkIn?.checkedIn && (
  <div className="mx-4 lg:mx-8 mt-5 mb-4 p-5 rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-yellow-500/10 relative">

    <button
      onClick={() => setShowCheckInReward(false)}
      className="absolute top-3 right-3 text-base-content/50 hover:text-base-content text-xl"
    >
      ×
    </button>

    <div className="flex items-start gap-4">
      <div className="text-3xl">🎉</div>

      <div className="flex-1">
        <h3 className="text-lg font-bold text-amber-600">
          Daily Check-in Successful!
        </h3>

        <p className="text-sm opacity-70 mt-1">
          Great job! Keep your coding streak alive.
        </p>

        <div className="flex flex-wrap gap-3 mt-4">
          <div className="px-4 py-2 rounded-xl bg-amber-500/10">
            <p className="text-xs opacity-60">Daily Reward</p>
            <p className="font-bold text-amber-600">
              +{checkIn.dailyCoins} Coins
            </p>
          </div>

          {checkIn.bonusCoins > 0 && (
            <div className="px-4 py-2 rounded-xl bg-orange-500/10">
              <p className="text-xs opacity-60">Milestone Bonus</p>
              <p className="font-bold text-orange-500">
                +{checkIn.bonusCoins} Coins
              </p>
            </div>
          )}

          <div className="px-4 py-2 rounded-xl bg-base-200">
            <p className="text-xs opacity-60">Current Streak</p>
            <p className="font-bold">
              🔥 {checkIn.streak} Days
            </p>
          </div>
        </div>

        <p className="text-sm font-semibold mt-3">
          Total earned today: +{checkIn.totalCoins} Coins
        </p>
      </div>
    </div>
  </div>
)}
          {/* PAGE CONTENT */}

<main className="p-4 sm:p-6 lg:p-8">

  {/* PAGE HEADING */}
  <div className="mb-6">
    <h1 className="text-2xl font-bold">
      {activeSection}
    </h1>

    <p className="text-sm text-base-content/60 mt-1">
      {activeSection === 'All Questions'
        ? 'Practice problems and improve your DSA skills.'
        : activeSection === 'My Lists'
        ? 'All the problems you have successfully solved.'
        : activeSection === 'Quest'
        ? (<Quest />)
        : activeSection === 'My Playgrounds'
        ? (<MyPlaygrounds />)
        : activeSection === 'Progress'
        ? (<ProgressDashboard />)
        : activeSection === 'Notes'
        ? 'Your personal space for DSA notes, ideas and learning.'
        : activeSection === 'Orders'
        ? 'Track your redeemed rewards and delivery status.'
        : 'This section is coming soon.'}
    </p>
  </div>

  {activeSection === 'Notes' ? (
    <Notes onRegisterSave={(saveFunction) => {
      notesSaveRef.current = saveFunction;
    }} />
  ) : isProblemSection ? (
    <>

      {/* DESKTOP FILTERS AND SEARCH - STICKY */}
      <div className="hidden lg:block sticky top-16 z-20 bg-base-200 pb-2">

        {/* FILTERS */}
        <section className="flex flex-wrap items-center gap-3 mb-6">

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="select select-bordered select-sm sm:select-md"
            disabled={activeSection === 'My Lists'}
          >
            <option value="all">All Problems</option>
            <option value="solved">Solved Problems</option>
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="select select-bordered select-sm sm:select-md"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="select select-bordered select-sm sm:select-md"
          >
            <option value="all">All Tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>

        </section>

        {/* SEARCH AND SORT */}
        <section className="flex flex-wrap gap-3 mb-5">

          <div className="flex-1 min-w-[180px] relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40"
            />

            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered w-full pl-11"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="select select-bordered"
          >
            <option value="default">Default order</option>
            <option value="title">Title: A to Z</option>
            <option value="difficulty">Difficulty</option>
            <option value="newest">Newest first</option>
          </select>

          <button
            onClick={resetFilters}
            className="btn btn-ghost btn-square"
            title="Reset filters"
          >
            <RotateCcw size={18} />
          </button>

        </section>
      </div>

      {/* MOBILE SEARCH AND FILTERS - STICKY */}
      <div className="lg:hidden sticky top-16 z-20 bg-base-200 pb-3">

        <div className="flex items-center gap-2">

          {/* SEARCH */}
          <div className="flex-1 min-w-0 relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40"
            />

            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered input-sm sm:input-md w-full pl-9"
            />
          </div>

          {/* FILTER BUTTON */}
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className={`btn btn-sm sm:btn-md gap-2 ${
              showMobileFilters ? 'btn-neutral' : 'btn-outline'
            }`}
          >
            <List size={17} />
            Filters
            <span className="text-xs">
              {showMobileFilters ? '▲' : '▼'}
            </span>
          </button>

        </div>

        {/* MOBILE FILTER DROPDOWN */}
        {showMobileFilters && (
          <div className="mt-3 p-4 rounded-xl border border-base-300 bg-base-100 shadow-lg space-y-3">

            {/* STATUS */}
            <div>
              <label className="text-xs font-medium text-base-content/60 mb-1 block">
                Status
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="select select-bordered select-sm w-full"
                disabled={activeSection === 'My Lists'}
              >
                <option value="all">All Problems</option>
                <option value="solved">Solved Problems</option>
              </select>
            </div>

            {/* DIFFICULTY */}
            <div>
              <label className="text-xs font-medium text-base-content/60 mb-1 block">
                Difficulty
              </label>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="select select-bordered select-sm w-full"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            {/* TAGS */}
            <div>
              <label className="text-xs font-medium text-base-content/60 mb-1 block">
                Tags
              </label>

              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="select select-bordered select-sm w-full"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>

            {/* SORT */}
            <div>
              <label className="text-xs font-medium text-base-content/60 mb-1 block">
                Sort By
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="select select-bordered select-sm w-full"
              >
                <option value="default">Default order</option>
                <option value="title">Title: A to Z</option>
                <option value="difficulty">Difficulty</option>
                <option value="newest">Newest first</option>
              </select>
            </div>

            {/* RESET */}
            <div className="flex justify-between items-center pt-2">
              <button
                onClick={resetFilters}
                className="btn btn-ghost btn-sm gap-2"
              >
                <RotateCcw size={15} />
                Reset Filters
              </button>

              <button
                onClick={() => setShowMobileFilters(false)}
                className="btn btn-neutral btn-sm"
              >
                Done
              </button>
            </div>

          </div>
        )}
      </div>

      {/* PROBLEM COUNT */}
      <div className="flex items-center justify-between border-b border-base-300 pb-4 mb-3">
        <p className="text-sm text-base-content/60">
          <span className="font-semibold text-base-content">
            {filteredProblems.length}
          </span>{' '}
          Problems
        </p>

        <p className="text-sm text-base-content/60">
          <Check size={15} className="inline text-emerald-600 mr-1" />
          {solvedProblems.length} Solved
        </p>
      </div>

      {/* PROBLEM LIST */}
      {loading ? (
        <div className="flex justify-center items-center py-24">
          <span className="loading loading-spinner loading-lg text-emerald-600" />
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <p className="text-error mb-4">{error}</p>
          <button
            onClick={fetchProblems}
            className="btn btn-neutral btn-sm"
          >
            Try Again
          </button>
        </div>
      ) : filteredProblems.length === 0 ? (
        <div className="text-center py-20 text-base-content/60">
          <Search size={35} className="mx-auto mb-3 opacity-40" />
          <p className="font-semibold">No problems found</p>
          <p className="text-sm mt-1">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div>
          {filteredProblems.map((problem, index) => (
            <div
              key={problem._id}
              className="w-full flex items-center justify-between gap-3 px-3 sm:px-5 py-4 rounded-lg hover:bg-base-100 transition group"
            >
              <NavLink
                to={`/problem/${problem._id}`}
                className="flex items-center gap-3 sm:gap-5 min-w-0 flex-1"
              >
                <span className="text-base-content/40 text-sm w-6 shrink-0">
                  {index + 1}.
                </span>

                <span className="font-medium text-sm sm:text-[15px] group-hover:text-emerald-600 truncate">
                  {problem.title}
                </span>
              </NavLink>

              <div className="flex items-center gap-3 sm:gap-7 shrink-0">
                {isSolved(problem._id) && (
                  <span className="badge badge-success badge-sm gap-1">
                    <Check size={12} />
                    Solved
                  </span>
                )}

                <span
                  className={`text-xs sm:text-sm font-medium ${
                    problem.difficulty?.toLowerCase() === 'easy'
                      ? 'text-emerald-600'
                      : problem.difficulty?.toLowerCase() === 'medium'
                      ? 'text-amber-500'
                      : 'text-error'
                  }`}
                >
                  {problem.difficulty}
                </span>

                <button
                  onClick={() => handleFavourite(problem._id)}
                  className="btn btn-ghost btn-sm btn-circle"
                  title={isFavourite(problem._id) ? 'Remove from favourites' : 'Add to favourites'}
                >
                  <Star
                    size={19}
                    className={
                      isFavourite(problem._id)
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-base-content/50'
                    }
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </>
  ) : activeSection === 'Orders' ? (
  <section className="bg-base-100 border border-base-300 rounded-2xl p-6 sm:p-8">

    <div className="flex items-center gap-3 mb-5">
      <Package size={24} className="text-amber-600" />
      <h2 className="text-xl font-bold">Your Orders</h2>
    </div>

    {ordersLoading && (
      <p className="text-center py-9">
        Loading your orders...
      </p>
    )}

    {ordersError && (
      <p className="text-center py-9 text-error">
        {ordersError}
      </p>
    )}

    {!ordersLoading && !ordersError && orders.length === 0 && (
      <div className="text-center py-9">
        <div className="w-16 h-16 mx-auto rounded-full bg-base-200 flex items-center justify-center">
          <ShoppingBag size={28} className="text-base-content/50" />
        </div>

        <h3 className="font-semibold mt-4">
          No orders yet
        </h3>

        <p className="text-sm text-base-content/60 mt-2">
          Redeem a product to see your order details and delivery status.
        </p>

        <button
          onClick={() => navigate('/redeem')}
          className="btn btn-outline btn-sm mt-5"
        >
          Visit Store
        </button>
      </div>
    )}

    {!ordersLoading && !ordersError && orders.length > 0 && (
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="border border-base-300 rounded-xl p-4 sm:p-5"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <h3 className="font-bold">
                  {order.productName}
                </h3>

                <p className="text-sm text-base-content/60 mt-1">
                  Quantity: {order.quantity}
                </p>
              </div>

              <span className="badge badge-warning capitalize">
                {order.status}
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-3 mt-4 text-sm">
              <p className="text-base-content/60">
                Ordered: {new Date(order.orderedAt).toLocaleDateString('en-IN')}
              </p>

              <p className="font-semibold text-amber-600 flex items-center gap-1">
                {order.coinsUsed.toLocaleString('en-IN')}
                <Coins size={15} />
              </p>
            </div>

            {order.receivedAt && (
              <p className="text-sm text-success mt-2">
                Received on: {new Date(order.receivedAt).toLocaleDateString('en-IN')}
              </p>
            )}
          </div>
        ))}
      </div>
    )}

  </section>
) : (
    /* PLACEHOLDER FOR FUTURE PAGES */
    <div className="bg-base-100 border border-base-300 rounded-2xl py-20 px-5 text-center">
      <div className="w-16 h-16 rounded-full bg-base-200 flex items-center justify-center mx-auto mb-4">
        <BookOpen size={28} className="text-base-content/60" />
      </div>

      <h2 className="text-xl font-bold mb-2">
        {activeSection}
      </h2>

      <p className="text-base-content/60 text-sm max-w-md mx-auto">
        We're preparing this section. Its functionality will be added next.
      </p>

      <button
        onClick={() => handleSectionChange('All Questions')}
        className="btn btn-neutral btn-sm mt-6"
      >
        Go to All Questions
      </button>
    </div>
  )}

</main>

        </div>
      </div>
    </div>
  );
}

export default Homepage;
