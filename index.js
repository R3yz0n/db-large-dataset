const pool = require("./config");
const path = require("path");
const fs = require("fs");
const {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} = require("@google/genai");
const OpenAI = require("openai");
const Anthropic = require("@anthropic-ai/sdk");

require("dotenv").config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const client = new GoogleGenAI({
  apiKey: process.env.GENIMI_API_KEY,
});

const claudeClient = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

const prompt = "migrate data from dataset.csv into database";

async function connectToDatabase(query) {
  try {
    await pool.connect();
    console.log("Database connection successful");
    const result = await pool.query(query);
    await pool.end();
    return result;
  } catch (err) {
    console.error("Error connecting to the database", err);
  }
}

async function geminiAi() {
  const uploadedFile = await client.files.upload({
    file: path.join(__dirname, "dataset.csv"),
    purpose: "user_data",
  });
  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: createUserContent([
      createPartFromUri(uploadedFile.uri, uploadedFile.mimeType),
      "\n\n",
      prompt,
    ]),
  });
  const query = response.text.trim();
  console.log(query);

  await connectToDatabase(query);

  return query;
}

// async function openAi() {
//   // const file = await openai.files.create({
//   //   file: fs.createReadStream("dataset.csv"),
//   //   purpose: "user_data",
//   // });

//   const response = await openai.chat.completions.create({
//     model: "gpt-4o",
//     messages: [
//       {
//         role: "user",
//         content: [
//           // {
//           //   type: "input_file",
//           //   file_id: file.id,
//           // },
//           {
//             type: "input_text",
//             text: prompt,
//           },
//         ],
//       },
//     ],
//   });
//   return response.choices[0].message.content;
// }

// async function claudeAi() {
//   const response = await claudeClient.messages.create({
//     model: "claude-2",
//     messages: [
//       {
//         role: "user",
//         content: [
//           {
//             type: "input_text",
//             text: prompt,
//           },
//         ],
//       },
//     ],
//   });
//   return response.choices[0].message.content;
// }

geminiAi()
  .then((response) => {
    console.log(response);
  })
  .catch((error) => {
    console.error("Error:", error);
  });

// const express = require("express");
// const app = express();
// const PORT = 3000;

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });
// pool.query("", (err, res) => {
//   if (err) {
//     return console.error("Error running query", err);
//   }
//   console.log("Database connection successful");
// });
