
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import Editor from "@monaco-editor/react";
import axiosClient from "../utils/axiosClient";

const languages = [
    { label: "C++", value: "cpp", apiValue: "c++", editorValue: "cpp" },
    { label: "Java", value: "java", apiValue: "java", editorValue: "java" },
    { label: "JavaScript", value: "javascript", apiValue: "javascript", editorValue: "javascript" },
    { label: "Python", value: "python", apiValue: "python", editorValue: "python" }
];

const getInitialCode = (problem, language) => {
    const startCode = problem?.startCode || [];

    const selected = startCode.find(
        item => {
        const itemLanguage = item?.language?.toLowerCase();

        if (language === "cpp") {
            return itemLanguage === "cpp" || itemLanguage === "c++";
        }

        return itemLanguage === language.toLowerCase();
    }
    );

    return selected?.initialCode || "";
};

const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hrs, mins, secs]
        .map(value => String(value).padStart(2, "0"))
        .join(":");
};

const ContestPlay = () => {
    const { contestId } = useParams();
    const navigate = useNavigate();
    const [activeMobileView, setActiveMobileView] = useState("problem");

    const [contest, setContest] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [session, setSession] = useState(null);
    

    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedLanguage, setSelectedLanguage] = useState("cpp");
    const [drafts, setDrafts] = useState({});
    const [results, setResults] = useState({});
    const [currentScore, setCurrentScore] = useState(0);
    const [acceptedQuestions, setAcceptedQuestions] = useState({});

    const [remainingTime, setRemainingTime] = useState(0);
    const [loading, setLoading] = useState(true);
    const [running, setRunning] = useState(false);
    const [finalSubmitting, setFinalSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [finalResult, setFinalResult] = useState(null);

    const [activeTab, setActiveTab] = useState("description");

    const activeQuestion = questions[activeIndex];
    const problem = activeQuestion?.problem;
    const problemId = activeQuestion?.problemId;

    // Start contest and restore existing session
    useEffect(() => {
        const startContest = async () => {
            try {
                setLoading(true);

                const { data } = await axiosClient.post(
                    `/contest/${contestId}/start`
                );

                if (!data.success) {
                    throw new Error(data.message || "Unable to start contest");
                }

                setContest(data.contest);
                console.log("CONTEST QUESTIONS:", data.questions);
console.log("FIRST PROBLEM:", data.questions?.[0]?.problem);
                setQuestions(data.questions || []);
                setSession(data.session);

                const savedAnswers = data.session?.answers || {};
                const restoredDrafts = {};
                const restoredResults = {};
                const restoredAccepted = {};

                (data.questions || []).forEach(question => {
                    const id = question.problemId;
                    const saved = savedAnswers[id];
                    const savedLanguages = saved?.languages || {};
                    restoredAccepted[id] =
    saved?.accepted === true ||
    Object.values(savedLanguages).some(
        result => result.status === "accepted"
    );

                    restoredDrafts[id] = {
                        languages: { ...savedLanguages }
                    };
                    const languageResults = Object.entries(savedLanguages);

                    if (languageResults.length > 0) {
        const latestResult = languageResults.sort(
            (a, b) =>
                new Date(b[1].savedAt) - new Date(a[1].savedAt)
        )[0][1];

        restoredResults[id] = {
            status: latestResult.status,
            testCasesPassed: latestResult.testCasesPassed,
            totalTestCases: latestResult.totalTestCases,
            runtime: latestResult.runtime,
            memory: latestResult.memory,
            pointsAwarded: latestResult.pointsAwarded,
            errorMessage: latestResult.errorMessage
        };
    }
});

setDrafts(restoredDrafts);
setResults(restoredResults);
setAcceptedQuestions(restoredAccepted);

const score = (data.questions || []).reduce(
    (total, question) => {
        const saved = savedAnswers[question.problemId];
        const hasAccepted =
            saved?.accepted === true ||
            Object.values(saved?.languages || {}).some(
                result => result.status === "accepted"
            );

        return total + (hasAccepted ? question.points : 0);
    },
    0
);

                //     if (saved) {
                //         restoredResults[id] = {
                //             status: saved.status,
                //             testCasesPassed: saved.testCasesPassed,
                //             totalTestCases: saved.totalTestCases,
                //             runtime: saved.runtime,
                //             memory: saved.memory,
                //             pointsAwarded: saved.pointsAwarded,
                //             errorMessage: saved.errorMessage
                //         };
                //     }
                // });

                // setDrafts(restoredDrafts);
                // setResults(restoredResults);

                // const score = Object.values(savedAnswers).reduce(
                //     (total, answer) => total + (answer.pointsAwarded || 0),
                //     0
                // );

                setCurrentScore(score);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to start contest"
                );
            } finally {
                setLoading(false);
            }
        };

        startContest();
    }, [contestId]);

    // Fixed contest timer based on official end time
    useEffect(() => {
        if (!contest?.endTime) return;

        const updateTimer = () => {
            const seconds = Math.max(
                0,
                Math.floor(
                    (new Date(contest.endTime).getTime() - Date.now()) / 1000
                )
            );

            setRemainingTime(seconds);
        };

        updateTimer();

        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [contest]);

    // Restore code when switching questions
    // useEffect(() => {
    //     if (!problemId) return;

    //     const saved = drafts[problemId];

    //     if (saved?.language) {
    //         const language = languages.find(
    //             item => item.apiValue === saved.language ||
    //                 item.value === saved.language
    //         );

    //         if (language) {
    //             setSelectedLanguage(language.value);
    //             return;
    //         }
    //     }

    //     setSelectedLanguage("cpp");
    // }, [problemId]);

    useEffect(() => {
    if (!problemId) return;

    setSelectedLanguage("cpp");
}, [problemId]);

    // const currentCode =
    //     drafts[problemId]?.code ??
    //     getInitialCode(problem, selectedLanguage);

    const selectedLanguageConfig = languages.find(
    item => item.value === selectedLanguage
);

const normalizedLanguage =
    selectedLanguageConfig?.apiValue === "c++"
        ? "cpp"
        : selectedLanguageConfig?.apiValue;

    // const currentCode =
    // drafts[problemId]?.languages?.[
    //     languages.find(item => item.value === selectedLanguage)?.apiValue
    // ]?.code ??
    // getInitialCode(problem, selectedLanguage);
    const currentCode =
    drafts[problemId]?.languages?.[selectedLanguageConfig?.apiValue]?.code ??
    drafts[problemId]?.languages?.[normalizedLanguage]?.code ??
    getInitialCode(problem, selectedLanguage);

    const handleCodeChange = (value) => {
        if (!problemId) return;

        const language = languages.find(
        item => item.value === selectedLanguage
    );

    if (!language) return;

        setDrafts(prev => ({
            ...prev,
            [problemId]: {
                ...prev[problemId],
                languages: {
                ...prev[problemId]?.languages,
                [language.apiValue]: {
                    ...prev[problemId]?.languages?.[language.apiValue],
                    code: value || "",
                    language: language.apiValue
                }
            }
            }
        }));
    };

    const handleLanguageChange = (value) => {
    const language = languages.find(item => item.value === value);
    if (!language) return;

    setSelectedLanguage(value);
};

    // Run code against contest test cases
    const handleRun = async () => {
        if (!problemId || !currentCode.trim()) {
            setError("Please write your code first.");
            return;
        }

        if (remainingTime <= 0) return;

        try {
            setRunning(true);
            setError("");

            const language = languages.find(
                item => item.value === selectedLanguage
            );

            const { data } = await axiosClient.post(
                `/contest/${contestId}/submit/${problemId}`,
                {
                    code: currentCode,
                    language: language.apiValue
                }
            );

            if (!data.success) {
                throw new Error(data.message || "Code evaluation failed");
            }

            setResults(prev => ({
                ...prev,
                [problemId]: data.result
            }));
console.log("Contest submission result:", data.result);
            setCurrentScore(data.result.currentScore);
            if (data.result.status === "accepted") {
    setAcceptedQuestions(prev => ({
        ...prev,
        [problemId]: true
    }));
}

            // setDrafts(prev => ({
            //     ...prev,
            //     [problemId]: {
            //         code: currentCode,
            //         language: language.apiValue
            //     }
            // }));

            setDrafts(prev => ({
    ...prev,
    [problemId]: {
        ...prev[problemId],
        languages: {
            ...prev[problemId]?.languages,
            [language.apiValue]: {
                ...prev[problemId]?.languages?.[language.apiValue],
                code: currentCode,
                language: language.apiValue
            }
        }
    }
}));

            setActiveTab("result");

// Automatically show result on mobile/tablet
if (window.innerWidth < 1024) {
    setActiveMobileView("problem");
}
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Code evaluation failed"
            );
        } finally {
            setRunning(false);
        }
    };

    // Final contest submission
    const handleFinalSubmit = async () => {
        if (remainingTime <= 0 || finalSubmitting) return;

        const confirmed = window.confirm(
            "Are you sure you want to submit the contest? You cannot change your answers afterwards."
        );

        if (!confirmed) return;

        try {
            setFinalSubmitting(true);
            setError("");

            const { data } = await axiosClient.post(
                `/contest/${contestId}/final-submit`
            );

            if (!data.success) {
                throw new Error(data.message || "Final submission failed");
            }

            setFinalResult(data.result);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Final submission failed"
            );
        } finally {
            setFinalSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-base-100">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (error && !contest) {
        return (
            <div className="min-h-screen flex flex-col gap-4 items-center justify-center bg-base-100 p-6">
                <p className="text-error text-lg">{error}</p>
                <button
                    onClick={() => navigate("/")}
                    className="btn btn-primary"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    if (finalResult) {
        return (
            <div className="min-h-screen bg-base-100 flex items-center justify-center p-6">
                <div className="card bg-base-200 w-full max-w-lg shadow-xl">
                    <div className="card-body text-center">
                        <h1 className="text-3xl font-bold text-success">
                            Contest Submitted!
                        </h1>

                        <p className="text-base-content/70">
                            Your attempt has been successfully recorded.
                        </p>

                        <div className="text-4xl font-bold my-5">
                            {finalResult.score} Points
                        </div>

                        <p>
                            Time taken: {formatTime(finalResult.finishTime)}
                        </p>

                        <div className="divider"></div>

                        {finalResult.questionResults?.map((item, index) => (
                            <div
                                key={item.problem || index}
                                className="flex justify-between border-b border-base-300 py-2"
                            >
                                <span>Question {index + 1}</span>
                                <span className={
                                    item.status === "accepted"
                                        ? "text-success"
                                        : "text-error"
                                }>
                                    {item.status} · {item.pointsAwarded} pts
                                </span>
                            </div>
                        ))}

                        <button
                            className="btn btn-primary mt-5"
                            onClick={() => navigate("/")}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!contest || !activeQuestion) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-base-100">
                <p>No contest questions available.</p>
            </div>
        );
    }

    const currentResult = results[problemId];

    return (
        <div className="h-screen overflow-hidden bg-base-100 text-base-content flex flex-col">

            {/* Header */}
            {/* <header className="h-16 shrink-0 px-4 md:px-6 border-b border-base-300 flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="font-bold text-lg truncate">
                        {contest.title}
                    </h1>
                    <p className="text-xs text-base-content/60">
                        {questions.length} Questions
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-center">
                        <p className="text-xs text-base-content/60">Your Score</p>
                        <p className="font-bold">{currentScore}</p>
                    </div>

                    <div className={`font-mono font-bold text-lg ${
                        remainingTime <= 300 ? "text-error" : "text-success"
                    }`}>
                        {formatTime(remainingTime)}
                    </div>

                    <button
                        onClick={handleFinalSubmit}
                        disabled={remainingTime <= 0 || finalSubmitting}
                        className="btn btn-primary btn-sm"
                    >
                        {finalSubmitting ? "Submitting..." : "Finish Contest"}
                    </button>
                </div>
            </header> */}



{/* Header */}
<header className="shrink-0 min-h-16 px-3 sm:px-4 md:px-6 py-2 border-b border-base-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

    {/* Contest title */}
    <div className="min-w-0">
        <h1 className="font-bold text-base sm:text-lg truncate">
            {contest.title}
        </h1>
        <p className="text-xs text-base-content/60">
            {questions.length} Questions
        </p>
    </div>

    {/* Score, Timer and Submit */}
    <div className="flex items-center justify-between sm:justify-end gap-3">

        <div className="text-center shrink-0">
            <p className="text-xs text-base-content/60">Your Score</p>
            <p className="font-bold text-sm sm:text-base">
                {currentScore}
            </p>
        </div>

        <div className={`font-mono font-bold text-base sm:text-lg ${
            remainingTime <= 300 ? "text-error" : "text-success"
        }`}>
            {formatTime(remainingTime)}
        </div>

        <button
            onClick={handleFinalSubmit}
            disabled={remainingTime <= 0 || finalSubmitting}
            className="btn btn-primary btn-xs sm:btn-sm whitespace-nowrap"
        >
            {finalSubmitting ? "Submitting..." : "Finish Contest"}
        </button>

    </div>
</header>


{/* Mobile Problem / Code Switcher */}
<div className="lg:hidden shrink-0 grid grid-cols-2 gap-2 p-2 border-b border-base-300 bg-base-100">
    <button
        onClick={() => setActiveMobileView("problem")}
        className={`btn btn-sm ${
            activeMobileView === "problem"
                ? "btn-primary"
                : "btn-ghost"
        }`}
    >
        Problem
    </button>

    <button
        onClick={() => setActiveMobileView("code")}
        className={`btn btn-sm ${
            activeMobileView === "code"
                ? "btn-primary"
                : "btn-ghost"
        }`}
    >
        Code Editor
    </button>
</div>

            {/* Timer ended notice */}
            {remainingTime <= 0 && (
                <div className="bg-warning/15 text-warning-content p-3 text-center">
                    Contest time has ended. Your attempt will be finalized automatically.
                </div>
            )}

            {error && (
                <div className="alert alert-error rounded-none">
                    <span>{error}</span>
                    <button onClick={() => setError("")}>✕</button>
                </div>
            )}

            {/* Main layout */}
            <div className="flex flex-1 min-h-0 overflow-hidden flex-col lg:flex-row">

                {/* Left panel */}
                <aside
    className={`w-full lg:w-[42%] border-r border-base-300 flex-col min-h-0 overflow-hidden ${
        activeMobileView === "problem" ? "flex" : "hidden"
    } lg:flex`}
>
                    {/* Question navigation */}
                    {/* <div className="flex shrink-0 gap-2 p-3 border-b border-base-300 overflow-x-auto">
                        {questions.map((question, index) => {
                            const result = results[question.problemId];

                            return (
                                <button
                                    key={question.problemId}
                                    onClick={() => setActiveIndex(index)}
                                    className={`btn btn-sm shrink-0 ${
                                        activeIndex === index
                                            ? "btn-primary"
                                            : "btn-ghost"
                                    }`}
                                >
                                    Q{index + 1}
                                    {acceptedQuestions[question.problemId] && " ✓"}
                                </button>
                            );
                        })}
                    </div> */}


{/* Question navigation */}
<div className="flex shrink-0 gap-1.5 p-1.5 border-b border-base-300 overflow-x-auto">
    {questions.map((question, index) => {
        const isAccepted = acceptedQuestions[question.problemId];

        return (
            <button
                key={question.problemId}
                onClick={() => setActiveIndex(index)}
                className={`min-w-12 h-8 px-2 rounded-lg shrink-0 text-sm font-semibold transition-colors ${
                    activeIndex === index
                        ? "bg-primary text-primary-content"
                        : isAccepted
                            ? "bg-success/15 text-success border border-success/30"
                            : "bg-base-200 text-base-content hover:bg-base-300"
                }`}
            >
                Q{index + 1}
                {isAccepted && " ✓"}
            </button>
        );
    })}
</div>


                    {/* Description tabs */}
                    <div className="tabs tabs-bordered px-3 shrink-0">
                        <button
                            className={`tab ${activeTab === "description" ? "tab-active" : ""}`}
                            onClick={() => setActiveTab("description")}
                        >
                            Description
                        </button>

                        <button
                            className={`tab ${activeTab === "result" ? "tab-active" : ""}`}
                            onClick={() => setActiveTab("result")}
                        >
                            Result
                        </button>
                    </div>

                    <div className="p-4 overflow-y-auto flex-1 min-h-0">
                        {activeTab === "description" ? (
                            <>
                                <h2 className="text-xl font-bold mb-2">
                                    {activeQuestion.problem?.title}
                                </h2>

                                <div className="flex items-center gap-3 mb-4">
                                    <span className={`badge ${
                                        activeQuestion.difficulty === "easy"
                                            ? "badge-success"
                                            : activeQuestion.difficulty === "medium"
                                                ? "badge-warning"
                                                : "badge-error"
                                    }`}>
                                        {activeQuestion.difficulty}
                                    </span>

                                    <span className="badge badge-outline">
                                        {activeQuestion.points} Points
                                    </span>
                                </div>

                                <div className="whitespace-pre-wrap leading-7 text-sm">
                                    {activeQuestion.problem?.description}
                                </div>

                                <h3 className="font-bold mt-6 mb-3">
                                    Visible Test Cases
                                </h3>

                                {activeQuestion.problem?.visibleTestCases?.map(
                                    (testCase, index) => (
                                        <div
                                            key={index}
                                            className="bg-base-200 rounded-lg p-3 mb-3 text-sm"
                                        >
                                            <p className="font-semibold mb-1">
                                                Example {index + 1}
                                            </p>
                                            <p className="text-base-content/70">
                                                Input:
                                            </p>
                                            <pre className="whitespace-pre-wrap mb-2">
                                                {testCase.input}
                                            </pre>
                                            <p className="text-base-content/70">
                                                Output:
                                            </p>
                                            <pre className="whitespace-pre-wrap">
                                                {testCase.output}
                                            </pre>
                                            {testCase.explanation && (
                                                <p className="mt-2 text-base-content/70">
                                                    Explanation: {testCase.explanation}
                                                </p>
                                            )}
                                        </div>
                                    )
                                )}
                            </>
                        ) : (
                            <div>
                                <h2 className="text-xl font-bold mb-4">
                                    Execution Result
                                </h2>

                                {!currentResult ? (
                                    <p className="text-base-content/60">
                                        Run your code to see the result.
                                    </p>
                                ) : (
                                    <>
                                        <div className={`badge ${
                                            currentResult.status === "accepted"
                                                ? "badge-success"
                                                : "badge-error"
                                        } mb-4`}>
                                            {currentResult.status}
                                        </div>

                                        <p className="mb-2">
                                            Test Cases: {currentResult.testCasesPassed} / {currentResult.totalTestCases}
                                        </p>

                                        <p className="mb-2">
                                            Points: {currentResult.pointsAwarded}
                                        </p>

                                        <p className="mb-2">
                                            Runtime: {currentResult.runtime}
                                        </p>

                                        <p className="mb-2">
                                            Memory: {currentResult.memory}
                                        </p>

                                        {currentResult.errorMessage && (
                                            <pre className="bg-base-200 p-3 rounded-lg whitespace-pre-wrap text-error">
                                                {currentResult.errorMessage}
                                            </pre>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </aside>

                {/* Right panel - Editor */}
        <section
    className={`flex-1 min-w-0 flex-col min-h-0 overflow-hidden ${
        activeMobileView === "code" ? "flex" : "hidden"
    } lg:flex`}
>
                    <div className="h-14 shrink-0 px-4 border-b border-base-300 flex items-center justify-between gap-3">
                        <select
                            className="select select-bordered select-sm"
                            value={selectedLanguage}
                            onChange={e => handleLanguageChange(e.target.value)}
                            disabled={remainingTime <= 0}
                        >
                            {languages.map(language => (
                                <option
                                    key={language.value}
                                    value={language.value}
                                >
                                    {language.label}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={handleRun}
                            disabled={running || remainingTime <= 0}
                            className="btn btn-primary btn-sm"
                        >
                            {running ? (
                                <>
                                    <span className="loading loading-spinner loading-xs"></span>
                                    Running...
                                </>
                            ) : "Run & Submit Code"}
                        </button>
                    </div>

                    <div className="flex-1 min-h-0 overflow-hidden">
                            <Editor
                            height="100%"
                            language={
                                languages.find(
                                    item => item.value === selectedLanguage
                                )?.editorValue || "cpp"
                            }
                            theme="vs-dark"
                            value={currentCode}
                            onChange={handleCodeChange}
                            options={{
                                fontSize: 14,
                                minimap: { enabled: false },
                                automaticLayout: true,
                                scrollBeyondLastLine: false,
                                padding: { top: 16 },
                                readOnly: remainingTime <= 0
                            }}
                        />
                    </div>

                    <div className="h-12 shrink-0 border-t border-base-300 px-4 flex items-center justify-between text-xs text-base-content/60">
                        <span>
                            {currentResult
                                ? `Last result: ${currentResult.status}`
                                : "Your code is saved when you run it"}
                        </span>
                        <span>
                            Question {activeIndex + 1} of {questions.length}
                        </span>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default ContestPlay;
