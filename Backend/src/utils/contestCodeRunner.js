
const axios = require('axios');

const normalizeOutput = (output = '') => {
    return String(output)
        .replace(/\\n/g, '\n')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .trim()
        .split('\n')
        .map(line => line.trim().replace(/\s+/g, ' '))
        .join('\n');
};

const extMap = {
    cpp: 'cpp',
    python: 'py',
    javascript: 'js',
    java: 'java'
};

const runContestCode = async (problem, code, language) => {
    try {
        const ext = extMap[language];

        if (!ext) {
            throw new Error('Unsupported language');
        }

        if (!process.env.RAPIDAPI_KEY) {
            throw new Error('RapidAPI key is missing');
        }

        const allTestCases = [
            ...problem.visibleTestCases,
            ...problem.hiddenTestCases
        ];

        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = 'accepted';
        let errorMessage = null;

        for (const test of allTestCases) {
            try {
                console.log("INPUT:", JSON.stringify(test.input));
console.log("EXPECTED OUTPUT:", JSON.stringify(test.output));
console.log("LANGUAGE:", language);
console.log("CODE:", code);
                const response = await axios.post(
                    'https://onecompiler-apis.p.rapidapi.com/api/v1/run',
                    {
                        language,
                        stdin: test.input.replace(/\\n/g, '\n'),
                        files: [
                            {
                                name: language === 'java' ? 'Main.java' : `index.${ext}`,
                                content: code
                            }
                        ]
                    },
                    {
                        headers: {
                            'x-rapidapi-key': process.env.RAPIDAPI_KEY,
                            'x-rapidapi-host': 'onecompiler-apis.p.rapidapi.com',
                            'Content-Type': 'application/json'
                        },
                        timeout: 15000
                    }
                );

                const data = response.data;

                const stdout = data.stdout || '';
                const stderr = data.stderr || '';

                const actual = normalizeOutput(stdout);
const expected = normalizeOutput(test.output);

                const executionTime =
                    parseFloat(data.executionTime) || 0;

                const memoryUsed =
                    parseInt(data.memoryUsed) || 0;

console.log("ACTUAL:", JSON.stringify(actual));
console.log("EXPECTED:", JSON.stringify(expected));

                const passed =
                    data.status === 'success' &&
                    actual === expected;

                if (passed) {
                    testCasesPassed++;
                } else if (status === 'accepted') {
                    if (data.status !== 'success') {
                        status = 'runtime-error';
                        errorMessage = stderr || 'Execution error';
                    } else {
                        status = 'wrong-answer';
                        errorMessage = 'Output mismatch';
                    }
                }

                runtime += executionTime;
                memory = Math.max(memory, memoryUsed);

            } catch (error) {
                if (status === 'accepted') {
                    status = 'runtime-error';
                    errorMessage = error.message || 'Execution failed';
                }
            }
        }

        return {
            status,
            testCasesPassed,
            totalTestCases: allTestCases.length,
            runtime,
            memory,
            errorMessage
        };

    } catch (error) {
        throw error;
    }
};

module.exports = { runContestCode };
