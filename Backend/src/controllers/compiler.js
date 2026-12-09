const axios = require('axios');

const runCode = async (req, res) => {
  try {
    const { language, code, stdin = '' } = req.body;

    const LANGUAGE_FILES = {
      cpp: 'main.cpp',
      java: 'Main.java',
      python: 'main.py',
    };

    if (!language || typeof code !== 'string') {
      return res.status(400).json({
        error: 'Language and code are required',
      });
    }

    if (!LANGUAGE_FILES[language]) {
      return res.status(400).json({
        error: 'Unsupported language',
      });
    }

    const response = await axios.post(
      'https://onecompiler-apis.p.rapidapi.com/api/v1/run',
      {
        language,
        stdin,
        files: [
          {
            name: LANGUAGE_FILES[language],
            content: code,
          },
        ],
      },
      {
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': 'onecompiler-apis.p.rapidapi.com',
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    return res.status(200).json(response.data);

  } catch (error) {
    console.error(
      'Code execution error:',
      error.response?.data || error.message
    );

    return res.status(error.response?.status || 500).json({
      error: error.response?.data || error.message || 'Code execution failed',
    });
  }
};

module.exports = { runCode };