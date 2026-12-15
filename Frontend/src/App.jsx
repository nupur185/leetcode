import {Routes, Route, Navigate} from "react-router";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Homepage from "./pages/Homepage";
import { checkAuth } from "./authSlice";
import { useDispatch,useSelector } from "react-redux";
import { useEffect } from "react";
import AdminPanel from "./components/AdminPanel";
import ProblemPage from "./pages/ProblemPage";
import Admin from "./pages/Admin";
import AllProblem from "./components/allproblem";
import AdminDelete from "./components/AdminDelete";
import AdminVideo from "./components/AdminVideo";
import AdminUpload from "./components/AdminUpload";
import AdminUpdate from "./components/AdminUpdate";
import UpdateProblem from "./components/UpdateProblem";
import Payment from "./pages/Payment";
import Landingpage from "./pages/Landingpage";
import Redeem from "./pages/redeem";
import ContestDetails from "./pages/ContestDetails";
import ContestPlay from "./pages/ContestPlay";
import ContestResult from './pages/ContestResult';
import ContestLeaderboard from "./pages/ContestLeaderboard";


function App() {

  const dispatch= useDispatch();

  const mode = useSelector((s) => s.theme.mode);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('theme', mode);
  }, [mode]);

  //  user already authenticated or not
  const {isAuthenticated,user,loading} = useSelector((state)=>state.auth);

  useEffect(()=> {
    dispatch(checkAuth());
  },[dispatch]);  //yaha dependency empty v chor skte the, but we put dispatch in it, as dispatch v first time hi call hoga, and hum is useEffect ko v ek baar hi chalana chahte h

   if (loading) {
    return <div className="min-h-screen flex items-center justify-center">
      <span className="loading loading-spinner loading-lg"></span>
    </div>;
  }

  return (
    <>
      <Routes>
        <Route path="/" element= {isAuthenticated? <Homepage></Homepage>: <Navigate to="/landing"/>}></Route>
        <Route path="/login" element= {isAuthenticated? <Navigate to="/" /> : <Login></Login>}></Route>
        <Route path="/signup" element= {isAuthenticated? <Navigate to="/" /> : <Signup></Signup>}></Route>
        <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <Admin/> : <Navigate to="/"/>}></Route>
        <Route path="/admin/create" element={isAuthenticated && user?.role=== 'admin' ? <AdminPanel /> : <Navigate to="/" />}></Route>
        <Route path="/admin/update" element={isAuthenticated && user?.role=== 'admin' ? <AdminUpdate /> : <Navigate to="/" />}></Route>
        <Route path="/admin/update/:problemId" element={isAuthenticated && user?.role=== 'admin' ? <UpdateProblem /> : <Navigate to="/" />}></Route>
        <Route path="/admin/delete" element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />}></Route>
        <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />}></Route>
        <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />}></Route>
        <Route path="/problem/:problemId"  element={<ProblemPage />}></Route>
        <Route path="/payment"  element={<Payment />}></Route>
        <Route path="/landing" element={<Landingpage />}></Route>
        <Route path="/problems" element={<AllProblem />}></Route>
        <Route path="/redeem" element={isAuthenticated? <Redeem /> : <Signup></Signup>}></Route>
        <Route
    path="/contest/:contestId"
    element={isAuthenticated ? <ContestDetails /> : <Navigate to="/login" />}
/>
<Route
    path="/contest/:contestId/play"
    element={
        isAuthenticated
            ? <ContestPlay />
            : <Navigate to="/login" />
    }
/>
<Route
    path="/contest/history/:contestKey/my-result"
    element={
        isAuthenticated
            ? <ContestResult />
            : <Navigate to="/login" />
    }
/>
<Route
    path="/contest/history/:contestKey/leaderboard"
    element={
        isAuthenticated
            ? <ContestLeaderboard />
            : <Navigate to="/login" />
    }
/>
      </Routes>
    </>
  )
}

export default App;
