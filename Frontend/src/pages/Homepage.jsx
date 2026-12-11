// import { useEffect, useState } from 'react';
// import { NavLink } from 'react-router'; // Fixed import
// import { useDispatch, useSelector } from 'react-redux';
// import axiosClient from '../utils/axiosClient';
// import { logoutUser } from '../authSlice';
// import ThemeToggle from '../components/ThemeToggle';
// import {
//   Menu,
//   X,
//   LibraryBig,
//   Swords,
//   BookOpen,
//   GraduationCap,
//   List,
//   Star,
//   NotebookPen,
//   ChartNoAxesCombined,
//   Coins,
//   FlaskConical,
//   ClipboardList,
//   TerminalSquare,
//   Settings,
//   Sun,
//   LogOut,
//   UserRound
// } from 'lucide-react';

// function Homepage() {
//   const dispatch = useDispatch();
//   const { user } = useSelector((state) => state.auth);
//   const [problems, setProblems] = useState([]);
//   const [solvedProblems, setSolvedProblems] = useState([]);
//   const [mobileSidebar, setMobileSidebar] = useState(false);
//   const [filters, setFilters] = useState({
//     difficulty: 'all',
//     tag: 'all',
//     status: 'all' 
//   });

//   useEffect(() => {
//     const fetchProblems = async () => {
//       try {
//         const { data } = await axiosClient.get('/problem/getAllProblem');
//         setProblems(data);
//       } catch (error) {
//         console.error('Error fetching problems:', error);
//       }
//     };

//     const fetchSolvedProblems = async () => {
//       try {
//         const { data } = await axiosClient.get('/problem/problemSolvedByUser');
//         setSolvedProblems(data?.problemSolved || []);
//       } catch (error) {
//         console.error('Error fetching solved problems:', error);
//       }
//     };

//     fetchProblems();
//     if (user) fetchSolvedProblems();
//   }, [user]);

//   const handleLogout = () => {
//     dispatch(logoutUser());
//     setSolvedProblems([]); // Clear solved problems on logout
//   };

//   const filteredProblems = problems.filter(problem => {
//     const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
//     const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
//     const statusMatch = filters.status === 'all' || 
//                       solvedProblems.some(sp => sp._id === problem._id);
//     return difficultyMatch && tagMatch && statusMatch;
//   });

//   return (
//     <div className="min-h-screen bg-base-200">
//       {/* Navigation Bar */}
//       {/* <nav className="navbar bg-base-100 shadow-lg px-4">
//         <div className="flex-1">
//           <NavLink to="/" className="btn btn-ghost text-xl">CodePeak</NavLink>
//         </div>
//         <div className="flex">
//             <NavLink to="/payment" className="btn btn-ghost text-xl">Donate</NavLink>
//             </div>
//         <div className="flex-none gap-4">
//           <div className="dropdown dropdown-end">
//             <div tabIndex={0} className="btn btn-ghost">
//               {user?.firstName}
//             </div>
//             <ul className="mt-3 p-2 shadow menu menu-sm dropdown-content bg-base-100 rounded-box w-52">
//               <li><button onClick={handleLogout}>Logout</button></li>
//               {user.role==='admin' && <li><NavLink to="/admin">Admin</NavLink></li>}
//             </ul>
//           </div>
//         </div>
//         <ThemeToggle />
//       </nav> */}

//       {/* Main Content */}
//       {/* <div className="container mx-auto p-4"> */}
//         {/* Filters */}
//         <div className="flex flex-wrap gap-4 mb-6">
//           {/* New Status Filter */}
//           <select 
//             className="select select-bordered"
//             value={filters.status}
//             onChange={(e) => setFilters({...filters, status: e.target.value})}
//           >
//             <option value="all">All Problems</option>
//             <option value="solved">Solved Problems</option>
//           </select>

//           <select 
//             className="select select-bordered"
//             value={filters.difficulty}
//             onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
//           >
//             <option value="all">All Difficulties</option>
//             <option value="easy">Easy</option>
//             <option value="medium">Medium</option>
//             <option value="hard">Hard</option>
//           </select>

//           <select 
//             className="select select-bordered"
//             value={filters.tag}
//             onChange={(e) => setFilters({...filters, tag: e.target.value})}
//           >
//             <option value="all">All Tags</option>
//             <option value="array">Array</option>
//             <option value="linkedList">Linked List</option>
//             <option value="graph">Graph</option>
//             <option value="dp">DP</option>
//           </select>
//         </div>

//         {/* Problems List */}
//         <div className="grid gap-4">
//           {filteredProblems.map(problem => (
//             <div key={problem._id} className="card bg-base-100 shadow-xl">
//               <div className="card-body">
//                 <div className="flex items-center justify-between">
//                   <h2 className="card-title">
//                     <NavLink to={`/problem/${problem._id}`} className="hover:text-primary">
//                       {problem.title}
//                     </NavLink>
//                   </h2>
//                   {solvedProblems.some(sp => sp._id === problem._id) && (
//                     <div className="badge badge-success gap-2">
//                       <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
//                         <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
//                       </svg>
//                       Solved
//                     </div>
//                   )}
//                 </div>
                
//                 <div className="flex gap-2">
//                   <div className={`badge ${getDifficultyBadgeColor(problem.difficulty)}`}>
//                     {problem.difficulty}
//                   </div>
//                   <div className="badge badge-info">
//                     {problem.tags}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       {/* </div> */}



//       {/* DASHBOARD LAYOUT */}
// <div className="min-h-screen bg-base-200 text-base-content">

//   {/* MOBILE HEADER */}
//   <div className="lg:hidden navbar bg-base-100 border-b border-base-300 px-4">
//     <button
//       onClick={() => setMobileSidebar(true)}
//       className="btn btn-ghost btn-circle"
//     >
//       <Menu size={22} />
//     </button>

//     <div className="flex-1">
//       <NavLink to="/" className="text-xl font-extrabold">
//         Code<span className="text-emerald-600">Peak</span>
//       </NavLink>
//     </div>

//     <ThemeToggle />
//   </div>

//   <div className="flex min-h-screen">

//     {/* LEFT SIDEBAR */}
//     <aside
//       className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-[270px]
//       bg-base-100 border-r border-base-300 flex flex-col justify-between
//       transition-transform duration-300 ${
//         mobileSidebar
//           ? "translate-x-0"
//           : "-translate-x-full lg:translate-x-0"
//       }`}
//     >
//       <div>
//         <div className="h-[90px] px-8 flex items-center justify-between">
//           <NavLink to="/" className="text-[27px] font-extrabold">
//             Code<span className="text-emerald-600">Peak</span>
//           </NavLink>

//           <button
//             className="lg:hidden"
//             onClick={() => setMobileSidebar(false)}
//           >
//             <X size={22} />
//           </button>
//         </div>

//         <nav className="px-4 space-y-2">

//           <NavLink
//             to="/"
//             className={({ isActive }) =>
//               `flex items-center gap-4 px-4 py-3 rounded-lg transition ${
//                 isActive
//                   ? "bg-base-200 font-semibold"
//                   : "hover:bg-base-200"
//               }`
//             }
//             onClick={() => setMobileSidebar(false)}
//           >
//             <LibraryBig size={21} />
//             <span>Library</span>
//           </NavLink>

//           <button className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition">
//             <Swords size={21} />
//             <span>Quest</span>
//           </button>

//           <button className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition">
//             <BookOpen size={21} />
//             <span>Explore</span>
//           </button>

//           <button className="w-full flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-base-200 transition">
//             <GraduationCap size={21} />
//             <span>Study Plan</span>
//           </button>

//         </nav>
//       </div>

//       <div className="px-5 pb-9">
//         <div className="border-t border-base-300 pt-5">
//           <p className="text-sm text-base-content/60 text-center">
//             Keep practicing and reach your goals!
//           </p>
//         </div>
//       </div>
//     </aside>

//     {/* MOBILE OVERLAY */}
//     {mobileSidebar && (
//       <div
//         onClick={() => setMobileSidebar(false)}
//         className="fixed inset-0 bg-black/40 z-30 lg:hidden"
//       />
//     )}

//     {/* MAIN CONTENT */}
//     <div className="flex-1 min-w-0">

//       {/* TOP NAVBAR */}
//       <nav className="hidden lg:flex navbar bg-base-100 border-b border-base-300 px-6">
//         <div className="flex-1">
//           <span className="text-sm text-base-content/60">
//             Welcome back, {user?.firstName}
//           </span>
//         </div>

//         <div className="flex items-center gap-4">
//           <NavLink to="/payment" className="btn btn-ghost">
//             Donate
//           </NavLink>

//           <ThemeToggle />

//           {/* PROFILE DROPDOWN WILL GO HERE */}
//         </div>
//       </nav>

//       {/* EXISTING PROBLEM LIST */}
//       <div className="p-4 md:p-6">
//         {/* Keep your existing filters and problem list here */}
//       </div>

//     </div>
//   </div>
// </div>






//     </div>
//   );
// }

// const getDifficultyBadgeColor = (difficulty) => {
//   switch (difficulty.toLowerCase()) {
//     case 'easy': return 'badge-success';
//     case 'medium': return 'badge-warning';
//     case 'hard': return 'badge-error';
//     default: return 'badge-neutral';
//   }
// };

// export default Homepage;



























import { useEffect, useMemo, useState } from 'react';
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
  RotateCcw
} from 'lucide-react';

import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import ThemeToggle from '../components/ThemeToggle';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);

  const [mobileSidebar, setMobileSidebar] = useState(false);
  // const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedTag, setSelectedTag] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [status, setStatus] = useState('all');
  const [activeSection, setActiveSection] = useState('All Questions');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    sortBy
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
  const handleSectionChange = (section) => {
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
    activeSection === 'All Questions' || activeSection === 'My Lists';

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

            <div className="flex items-center gap-2 sm:gap-4">

              <NavLink
                to="/payment"
                className="btn btn-ghost btn-sm sm:btn-md"
              >
                Donate
              </NavLink>

              {/* PROFILE DROPDOWN */}
              <div className="dropdown dropdown-end dropdown-bottom">

                <button
                  tabIndex={0}
                  className="btn btn-ghost btn-circle sm:btn-square sm:w-auto sm:px-3"
                  title="Profile"
                >
                  <div className="w-9 h-9 rounded-full bg-base-300 flex items-center justify-center font-bold text-lg">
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
                      <span className="text-xs">Progress</span>
                    </button>

                    <button
                      onClick={() => handleSectionChange('Points')}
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
              </div>
            </div>
          </nav>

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
                  : 'This section is coming soon.'}
              </p>
            </div>

            {isProblemSection ? (
              <>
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
                      <NavLink
                        key={problem._id}
                        to={`/problem/${problem._id}`}
                        className="w-full text-left flex items-center justify-between gap-3 px-3 sm:px-5 py-4 rounded-lg hover:bg-base-100 transition group"
                      >
                        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                          <span className="text-base-content/40 text-sm w-6 shrink-0">
                            {index + 1}.
                          </span>

                          <span className="font-medium text-sm sm:text-[15px] group-hover:text-emerald-600 truncate">
                            {problem.title}
                          </span>
                        </div>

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

                          
                        </div>
                      </NavLink>
                    ))}
                  </div>
                )}
              </>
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
