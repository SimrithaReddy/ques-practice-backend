import { Request, Response } from "express";
import questionColln from "../schemas/questionSchema";
import subjectsColln from "../schemas/subjectSchema";
import mongoose from "mongoose";
import UserColln from "../schemas/userSchema";
import UserTestResponseColln from "../schemas/userTestResponseSchema";
import QuestionColln from "../schemas/questionSchema";
import { IndianDateTime } from "../utils/timeStamps";
import OpenAI from "openai";



export const insertAllQuestionsService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params = req.query;

        const { subject_id, chapter_id } = params;

        data?.map((eachData: any) => {
            eachData.subject_id = subject_id;
            eachData.chapter_id = chapter_id || null;
        });

        const insertData = await questionColln.insertMany(data);

        return res.status(200).send({ data: insertData.length });
    }
    catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};


export const addSubjectService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const insertData = await subjectsColln.insertMany(data);

        return res.status(200).send({ data: insertData.length });
    }
    catch (error: any) {
        res.status(200).json({ message: error.message });
    }
};

export const addChaptersService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_id } = params;

        const insertData = await subjectsColln.updateOne(
            { _id: new mongoose.Types.ObjectId(subject_id) },
            {
                $push: {
                    chapters: { $each: data }
                }
            }
        );


        return res.status(200).send({ data: insertData });
    }
    catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};


export const updateChaptersService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_id, chapter_id } = params;
        const { chap_name } = data;


        const insertData = await subjectsColln.updateOne(
            {
                _id: new mongoose.Types.ObjectId(subject_id),
                "chapters._id": new mongoose.Types.ObjectId(chapter_id),
            },
            {
                $set: {
                    "chapters.$.chap_name": chap_name
                }
            }
        );


        return res.status(200).send({ data: insertData });
    }
    catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteChaptersService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_id, chapter_id } = params;


        const insertData = await subjectsColln.updateOne(
            {
                _id: new mongoose.Types.ObjectId(subject_id),
            },
            {
                $pull: {
                    chapters: { _id: new mongoose.Types.ObjectId(chapter_id) }
                }
            }
        );


        return res.status(200).send({ data: insertData });
    }
    catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};


export const getChaptersService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_id } = params;

        const { user_id } = data;

        if (!user_id) {
            res.status(500).json({ errMsg: "user_id is required." });
        };


        const findUser = await UserColln.findById(user_id).select('is_admin');
        const is_admin = findUser?.is_admin ?? 0;

        const civilSubQueryObj: any = {};

        if (is_admin === 0) {
            civilSubQueryObj["civil_sub"] = 0;
        } else if (is_admin === 1) {
            civilSubQueryObj["civil_sub"] = 1;
        };


        const insertData = await subjectsColln.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(subject_id),
                    ...civilSubQueryObj
                }
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    chapters: 1
                }
            }
        ]);

        const chapters = insertData?.[0]?.chapters || [];

        if (chapters?.length) {
            chapters.unshift({ chap_name: "None", _id: "" });
        };

        return res.status(200).send({ data: insertData?.[0]?.chapters || [] });
    }
    catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};


export const getSubjectsService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { user_id } = data;

        if (!user_id) {
            res.status(500).json({ errMsg: "user_id is required." });
        };


        const findUser = await UserColln.findById(user_id).select('is_admin');
        const is_admin = findUser?.is_admin ?? 0;

        const civilSubQuery: any = [];

        if (is_admin === 0) {
            civilSubQuery.push({ $match: { civil_sub: 0 } });
        } else if (is_admin === 1) {
            civilSubQuery.push({ $match: { civil_sub: 1 } });
        };


        const insertData = await subjectsColln.aggregate([
            ...civilSubQuery,
            {
                $project: {
                    _id: 1,
                    name: 1
                }
            }
        ]);


        return res.status(200).send({ data: insertData });
    }
    catch (error: any) {
        res.status(500).json({ errMsg: error.message });
    }
};


export const signInService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { email, pswd } = data;


        const insertData = await UserColln.aggregate([
            {
                $match: {
                    email: email,
                    pswd: pswd
                }
            }
        ]);



        if (insertData?.length) {
            return res.status(200).send({ status: 200, data: insertData?.[0] });
        };

        return res.status(200).send({ status: 204, message: "Invalid credentials", data: insertData });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(200).json({ message: error.message });
    }
};

export const signUpService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { email, pswd } = data;


        const insertData = await UserColln.create({
            email: email,
            name: email,
            pswd: pswd
        });




        return res.status(200).send({ status: 200, data: insertData });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(200).json({ message: error.message });
    }
};

export const getTestQuestionsService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        let { user_id, test_response_id, subject_id, chapter_id, ques_count, chap_name, difficulty } = data;

        if (!chapter_id) {
            chapter_id = null
        } else {
            chapter_id = new mongoose.Types.ObjectId(chapter_id);
        };


        if (test_response_id) {
            const quesResponse = await getUserTestResponseQuestionsService(data);
            if (quesResponse.errMsg) {
                return res.status(500).send({ status: 500, data: quesResponse });
            };
            return res.status(200).send({ status: 200, data: quesResponse });
        };



        const getData = await UserTestResponseColln.aggregate([
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    subject_id: new mongoose.Types.ObjectId(subject_id),
                    chapter_id: chapter_id,
                    // submission_sts: 2
                }
            },
            { $unwind: "$response_sheet" },
            {
                $facet: {
                    wrong_ids: [
                        { $match: { "response_sheet.res_sts": { $in: [2, 3] } } },
                        {
                            $group: {
                                _id: null,
                                wrong_ques_ids: { $addToSet: "$response_sheet.ques_id" }
                            }
                        }
                    ],
                    all_ids: [
                        {
                            $group: {
                                _id: null,
                                all_ques_ids: { $addToSet: "$response_sheet.ques_id" }
                            }
                        }
                    ],
                }
            }
        ]);

        const { wrong_ids, all_ids } = getData?.[0] || {};
        const { all_ques_ids } = all_ids?.[0] || {};
        const { wrong_ques_ids } = wrong_ids?.[0] || {};



        // return res.status(200).send({
        //     status: 200,
        //     data: getData?.[0]
        // });


        const noMatchAllQuesIdsQuery: any = {};
        const noMatchWrongQuesIdsQuery: any = {};

        if (all_ques_ids?.length) {
            noMatchAllQuesIdsQuery._id = { $nin: all_ques_ids };
        };
        if (wrong_ques_ids?.length) {
            noMatchWrongQuesIdsQuery._id = { $in: wrong_ques_ids };
        };
        const diffSet = new Set(["easy", "medium", "hard"]);

        if (diffSet.has(difficulty)) {
            noMatchAllQuesIdsQuery["difficulty"] = difficulty;
        };


        const resultantQuestionsArr = [];

        const getQuestions = await QuestionColln.aggregate([
            {
                $match: {
                    subject_id: new mongoose.Types.ObjectId(subject_id),
                    chapter_id: chapter_id,
                    ...noMatchAllQuesIdsQuery
                }
            },
            {
                $sample: { size: Number(ques_count) }  // Randomly selects N documents
            }
        ]);

        // console.log(JSON.stringify([
        //     {
        //         $match: {
        //             subject_id: new mongoose.Types.ObjectId(subject_id),
        //             chapter_id: chapter_id,
        //             ...noMatchAllQuesIdsQuery
        //         }
        //     },
        //     { $limit: Number(ques_count) }
        // ], null, 2));

        resultantQuestionsArr.push(...getQuestions);

        // console.log(resultantQuestionsArr.length, "resultantQuestionsArr.length>>>>>>>>>>>>>>>");

        if (!getQuestions.length) {
            const getWrongQues = await QuestionColln.aggregate([
                {
                    $match: {
                        subject_id: new mongoose.Types.ObjectId(subject_id),
                        chapter_id: chapter_id,
                        ...noMatchWrongQuesIdsQuery
                    }
                },
                { $limit: Number(ques_count) }
            ]);


            resultantQuestionsArr.push(...getWrongQues);
        };

        // return res.status(200).send({
        //     status: 200,
        //     data: resultantQuestionsArr
        // });


        const maxTestCount = await UserTestResponseColln.aggregate([
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    subject_id: new mongoose.Types.ObjectId(subject_id),
                }
            },
            { $count: "count" }
        ]);


        const count = maxTestCount?.[0]?.count || 0;

        let test_name = `Test ${count + 1}`;

        if (chap_name) {
            test_name = `${chap_name}-Test ${count + 1}`;
        };

        const toAddPayload: any = {
            user_id,
            test_name: test_name,
            subject_id,
            chapter_id,
            ttl_test_marks: 0,
            ttl_user_achieved_marks: 0,
            response_sheet: []
        };

        // Make sure this is initialized somewhere before:
        toAddPayload.response_sheet = [];

        // Safer: if resultantQuestionsArr might be undefined/null, default to []
        resultantQuestionsArr.forEach((eachQues) => {
            toAddPayload.ttl_test_marks += eachQues.marks ?? 1;

            toAddPayload.response_sheet.push({
                ques_id: eachQues._id,
                marks: eachQues.marks,
                choosen_option_ids: [],
                res_sts: 3, // 1-Correct, 2-Wrong, 3-Not Attempted
                time_duration: 0
            });
        });


        if (toAddPayload?.response_sheet?.length) {

            toAddPayload.response_sheet?.map((eachQues: any, i: number) => {
                eachQues.ques_seq = i + 1 || 1;
            });


            const addData: any = await UserTestResponseColln.create(toAddPayload);

            const response_sheet = addData?.response_sheet || [];


            resultantQuestionsArr?.map((eachQues, i) => {
                const { _id } = eachQues;

                const matchingDoc = response_sheet?.find((eachRes: any) => eachRes.ques_id?.toString() === _id?.toString());

                eachQues.response_sheet_id = matchingDoc?._id || "";
                eachQues.ques_seq = matchingDoc?.ques_seq || 1;
            });


            return res.status(200).send({
                status: 200,
                data: {
                    quesData: resultantQuestionsArr,
                    test_response_id: addData._id,
                }
            });
        };

        return res.status(200).send({ status: 200, data: { quesData: resultantQuestionsArr } });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


const getUserTestResponseQuestionsService = async (data: any) => {
    try {
        let { user_id, test_response_id, subject_id, chapter_id, ques_count, chap_name } = data;


        const getData = await UserTestResponseColln.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(test_response_id),
                }
            }
        ]);


        const { response_sheet } = getData?.[0] || {};


        const all_ques_ids = response_sheet?.map((eachQues: any) => eachQues?.ques_id);


        const getQuestions = await QuestionColln.aggregate([
            {
                $match: {
                    _id: { $in: all_ques_ids },
                }
            }
        ]);




        getQuestions?.map((eachQues) => {
            const { _id } = eachQues;

            const matchingDoc = response_sheet?.find((eachRes: any) => eachRes.ques_id?.toString() === _id?.toString());


            eachQues.response_sheet_id = matchingDoc?._id || "";
            eachQues.choosen_option_ids = matchingDoc?.choosen_option_ids || [];
            eachQues.ques_seq = matchingDoc?.ques_seq || 1;
            eachQues.received_marks = matchingDoc?.received_marks || "";
            eachQues.res_sts = matchingDoc?.res_sts || "";
            eachQues.time_duration = matchingDoc?.time_duration || "";

            eachQues?.options?.map((eachOption: any) => {

                const findOption = eachQues.choosen_option_ids?.find((eachOptionId: any) => eachOptionId?.toString() === eachOption?._id?.toString());

                if (findOption) eachOption.choosen = true;

            });



        });

        const sortedQuestions = getQuestions.sort(
            (a, b) => a.ques_seq - b.ques_seq
        );


        return { test_response_id, quesData: sortedQuestions };
    }
    catch (error: any) {
        console.log(error.message);
        return { errMsg: error.message };
    }
};




export const getTestListingQuestionsService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        let { user_id, subject_id, chapter_id, page } = data;

        const chapterQueryObj: any = {};

        if (chapter_id) {
            chapterQueryObj["chapter_id"] = new mongoose.Types.ObjectId(chapter_id);
        };

        const pageNum = Number(page) || 1;   // page number
        const limit = 10;
        const skip = (pageNum - 1) * limit;

        const getData: any = await UserTestResponseColln.aggregate([
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    subject_id: new mongoose.Types.ObjectId(subject_id),
                    ...chapterQueryObj
                }
            },
            { $sort: { updatedAt: -1 } },
            {
                $facet: {
                    additionalData: [
                        {
                            $group: {
                                _id: null,
                                ttl_test_marks: { $sum: "$ttl_test_marks" },
                                ttl_user_achieved_marks: { $sum: "$ttl_user_achieved_marks" },
                            }
                        }
                    ],
                    quesData: [
                        { $skip: skip },      // 👈 page based
                        { $limit: limit },
                        {
                            $addFields: {
                                ques_count: { $size: "$response_sheet" }
                            }
                        },
                        {
                            $project: {
                                response_sheet: 0,
                                updatedAt: 0,
                                __v: 0,
                            }
                        },
                    ]
                }
            }
        ]);



        const countData = await UserTestResponseColln.countDocuments({
            user_id: new mongoose.Types.ObjectId(user_id),
            subject_id: new mongoose.Types.ObjectId(subject_id),
            ...chapterQueryObj,
        });



        const { additionalData, quesData } = getData?.[0] || {};


        quesData?.map((eachTest: any) => {
            const ttlMarks = eachTest.ttl_test_marks ?? 0;
            const achieved = eachTest.ttl_user_achieved_marks ?? 0;

            const score =
                ttlMarks > 0 ? (achieved / ttlMarks) * 100 : 0;

            eachTest.score = score?.toFixed(2);

        });


        const { ttl_test_marks, ttl_user_achieved_marks } = additionalData?.[0] || {};

        const score =
            ttl_test_marks > 0 ? (ttl_user_achieved_marks / ttl_test_marks) * 100 : 0;

        return res.status(200).send({
            status: 200,
            data: {
                ttl_count: countData,
                additionalData: {
                    ttl_test_marks,
                    ttl_user_achieved_marks,
                    score: score?.toFixed(2),
                },
                getData: quesData
            }
        });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


export const updateUserTestResponseService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { test_response_id, response_sheet_id, submission_sts, marks, res_sts, choosen_option_ids, time_duration } = data;

        let received_marks = 0;
        let user_submission_sts = 0;

        if (res_sts === 1) received_marks = marks;
        if (Number(submission_sts) !== 1 && Number(submission_sts)) user_submission_sts = Number(submission_sts);

        // console.log(user_submission_sts);

        const updateSubStsObj: any = {};

        if (Number(user_submission_sts)) {
            if (Number(user_submission_sts) === 1) {
                updateSubStsObj["submission_sts"] = user_submission_sts

            } else if (Number(user_submission_sts) === 2) {
                updateSubStsObj["submission_sts"] = user_submission_sts

            };

        };

        const updateResponseSheet = await UserTestResponseColln.updateOne(
            {
                _id: new mongoose.Types.ObjectId(test_response_id),
                "response_sheet._id": new mongoose.Types.ObjectId(response_sheet_id),
            },
            {
                $set: {
                    "response_sheet.$.choosen_option_ids": choosen_option_ids,
                    "response_sheet.$.res_sts": res_sts,
                    "response_sheet.$.received_marks": received_marks,
                    ...updateSubStsObj,
                },
                $inc: {
                    "response_sheet.$.time_duration": Math.max(time_duration, 0),
                }
            }
        );


        const findOneResponse = await UserTestResponseColln.findOne(
            { _id: new mongoose.Types.ObjectId(test_response_id) }
        );

        const response_sheet = findOneResponse?.response_sheet || [];

        let ttl_user_achieved_marks = 0;
        let crct_ques_count = 0;
        let wrng_ques_count = 0;
        let notAttempted_ques_count = 0;

        response_sheet?.map((eachQues) => {
            const res_sts = eachQues?.res_sts;//1-Correct, 2-Wrong, 3-Not Attempted

            ttl_user_achieved_marks += (eachQues?.received_marks ?? 0);

            if (res_sts === 1) {
                crct_ques_count += 1;
            } else if (res_sts === 2) {
                wrng_ques_count += 1;
            } else if (res_sts === 3) {
                notAttempted_ques_count += 1;
            };

        });


        const updateData = await UserTestResponseColln.updateOne(
            {
                _id: new mongoose.Types.ObjectId(test_response_id),
            },
            {
                $set: {
                    ttl_user_achieved_marks: ttl_user_achieved_marks,
                    crct_ques_count: crct_ques_count,
                    wrng_ques_count: wrng_ques_count,
                    notAttempted_ques_count: notAttempted_ques_count,
                    updatedAt: IndianDateTime(),
                }
            }
        );



        return res.status(200).send({ status: 200, data: updateResponseSheet });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


export const updateQuesService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { ques_id, explanation } = data;


        const updateData = await QuestionColln.updateOne(
            {
                _id: new mongoose.Types.ObjectId(ques_id),
            },
            {
                $set: {
                    explanation: explanation,
                    updatedAt: IndianDateTime(),
                }
            }
        );



        return res.status(200).send({ status: 200, data: updateData });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


export const generateQuestionsByAIService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_name, chap_name, count } = data;



        const numCount = Math.max(Number(count), 10);

        const topicText = chap_name
            ? `subject "${subject_name}" and chapter "${chap_name}"`
            : `subject "${subject_name}"`;

        const prompt = `
Generate ${numCount} multiple choice questions on ${topicText}.
Return ONLY valid JSON in the following format:

[
  {
    "question": "<b>Question text</b>",
    "options": [
      { "key": "A", "text": "Option text", "answerSts": false },
      { "key": "B", "text": "Option text", "answerSts": false },
      { "key": "C", "text": "Option text", "answerSts": true },
      { "key": "D", "text": "Option text", "answerSts": false }
    ],
    "marks": 1
  }
]

Rules:
- Only ONE option must have answerSts = true
- Use HTML tags like <b>, <i> where required
- No explanations
- No extra text outside JSON
- Questions must match GATE / ESE / TSPSC AEE level
- Avoid vague theory questions
`;




        const openai = new OpenAI({
            apiKey: process.env.GROQ_API_KEY,
            baseURL: "https://api.groq.com/openai/v1"
        });

        const MODELS = [
            "llama-3.1-70b-versatile",
            "mixtral-8x7b-32768",
            "llama-3.1-8b-instant"
        ];

        let questions = null;

        for (const model of MODELS) {
            try {
                const response: any = await openai.chat.completions.create({
                    model,
                    messages: [{ role: "user", content: prompt }],
                    temperature: 0.2
                });

                const raw = response.choices[0].message.content.trim();

                // ❌ If format is wrong, skip this model
                if (!raw.startsWith("[")) {
                    console.warn(`⚠️ Invalid format from ${model}, trying next...`);
                    continue;
                }

                // 4️⃣ JSON parse validation
                const parsed = JSON.parse(raw);

                // 5️⃣ Final semantic check (must be an array)
                if (!Array.isArray(parsed)) {
                    console.warn(`⚠️ Parsed data not an array from ${model}`);
                    continue;
                };

                // ✅ SUCCESS — all checks passed
                questions = parsed;
                console.log(`✅ Model succeeded: ${model}`);
                break; // 🔥 NOW we break because it truly worked

            } catch (err: any) {
                console.warn(`❌ Model error: ${model}`, err.message);
                continue; // Try next model
            }
        };


        if (!questions) {
            return res.status(503).json({
                success: false,
                errorCode: "AI_GENERATION_FAILED",
                message: "Unable to generate questions at the moment. Please try again.",
                details: "All AI models returned invalid output"
            });
        };






        return res.status(200).send({ status: 200, data: questions });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getChapterWiseScoresService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { user_id, subject_id, chapter_id } = data;

        console.log(data);

        const chapterObjQuery: any = {};
        let groupKey = "$subject_id";
        let type = "subject";



        if (subject_id) {
            chapterObjQuery["subject_id"] = new mongoose.Types.ObjectId(subject_id);
            groupKey = "$chapter_id";
            type = "chapter";
        };
        if (chapter_id) {
            chapterObjQuery["chapter_id"] = new mongoose.Types.ObjectId(chapter_id);
        };


        const updateData = await UserTestResponseColln.aggregate([
            {
                $match: {
                    user_id: new mongoose.Types.ObjectId(user_id),
                    ...chapterObjQuery,
                }
            },
            {
                $group: {
                    _id: groupKey,
                    ttl_test_marks: { $sum: "$ttl_test_marks" },
                    ttl_user_achieved_marks: { $sum: "$ttl_user_achieved_marks" },
                    tests_taken: { $sum: 1 },
                }
            }
        ]);



        console.log(updateData, UserTestResponseColln, "updateData>>>>>>>>>>>");




        if (!updateData?.length) return res.status(204).send({ status: 204, errMsg: "No Data Found." });



        const _ids = updateData?.map((eachData) => eachData._id);


        let resultantObj: any = {
            type,
            overAllScore: 0,
            ttl_test_marks: 0,
            ttl_user_achieved_marks: 0,
            overAllTestsTaken: 0,
            tests_taken: 0,
            arr: [],
            aboveLine: 0,
            belowLine: 0,
        };



        if (type === "subject") {

            const { subjectObj, chapterObj } = await getAllNamesService({ subject_ids: _ids, chapter_ids: [] });

            updateData?.forEach((eachSub) => {
                const { _id, ttl_test_marks, ttl_user_achieved_marks, tests_taken } = eachSub;

                const marks = Number(ttl_test_marks);
                const user_achieved_marks = Number(ttl_user_achieved_marks);
                const user_tests_taken = Number(tests_taken);


                const subject_name = subjectObj?.[_id?.toString()] || "";

                if (subject_name) {

                    resultantObj.ttl_test_marks += Number.isFinite(marks) ? marks : 0;
                    resultantObj.ttl_user_achieved_marks += Number.isFinite(user_achieved_marks) ? user_achieved_marks : 0;
                    resultantObj.tests_taken += Number.isFinite(user_tests_taken) ? user_tests_taken : 0;

                    const score =
                        marks > 0 ? (user_achieved_marks / marks) * 100 : 0;

                    if (score < 80) {
                        resultantObj.belowLine += 1;
                    } else {
                        resultantObj.aboveLine += 1;
                    };


                    resultantObj.arr.push({
                        subject_id: _id,
                        subject_name: subject_name,
                        ttl_test_marks,
                        ttl_user_achieved_marks,
                        tests_taken,
                        score: score?.toFixed(2)
                    });

                };

            });



        } else {

            const { subjectObj, chapterObj } = await getAllNamesService({ subject_ids: [subject_id], chapter_ids: _ids });


            console.log(chapterObj, "chapterObj>>>>>>>>>>>");



            updateData?.forEach((eachSub) => {
                const { _id, ttl_test_marks, ttl_user_achieved_marks, tests_taken } = eachSub;

                const marks = Number(ttl_test_marks);
                const user_achieved_marks = Number(ttl_user_achieved_marks);
                const user_tests_taken = Number(tests_taken);


                const chapter_name = chapterObj?.[_id?.toString()] || "";

                if (chapter_name) {

                    resultantObj.ttl_test_marks += Number.isFinite(marks) ? marks : 0;
                    resultantObj.ttl_user_achieved_marks += Number.isFinite(user_achieved_marks) ? user_achieved_marks : 0;
                    resultantObj.tests_taken += Number.isFinite(user_tests_taken) ? user_tests_taken : 0;


                    const score =
                        marks > 0 ? (user_achieved_marks / marks) * 100 : 0;


                    if (score < 80) {
                        resultantObj.belowLine += 1;
                    } else {
                        resultantObj.aboveLine += 1;
                    };

                    resultantObj.arr.push({
                        chap_id: _id,
                        chap_name: chapter_name,
                        ttl_test_marks,
                        ttl_user_achieved_marks,
                        tests_taken,
                        score: score?.toFixed(2)
                    });

                };

            });

        };


        const score =
            resultantObj.ttl_test_marks > 0 ? (resultantObj.ttl_user_achieved_marks / resultantObj.ttl_test_marks) * 100 : 0;

        resultantObj.overAllScore = score?.toFixed(2);


        return res.status(200).send({ status: 200, data: resultantObj });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};



export const getAdminQuestionsListingService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { user_id, subject_id, chapter_id, limit, page, difficulty } = data;

        // console.log(data);
        const chapterObjQuery: any = {};


        if (subject_id) {
            chapterObjQuery["subject_id"] = new mongoose.Types.ObjectId(subject_id);
        };
        if (chapter_id) {
            chapterObjQuery["chapter_id"] = new mongoose.Types.ObjectId(chapter_id);
        };
        if (difficulty) {
            chapterObjQuery["difficulty"] = difficulty;
        };

        const pageNum = Number(page) || 1;
        const pageSize = Number(limit) || 10;

        const skip = (pageNum - 1) * pageSize;


        const updateData = await QuestionColln.aggregate([
            {
                $match: {
                    ...chapterObjQuery,
                },
            },
            { $sort: { question: 1 } },   // optional but recommended
            { $skip: skip },
            { $limit: pageSize }
        ]);

        const countData = await QuestionColln.countDocuments({
            ...chapterObjQuery,
        });





        return res.status(200).send({
            status: 200,
            data:
            {
                additionalData: {
                    totalCount: countData
                },
                questionsArr: updateData
            }
        });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};


const getAllNamesService = async (data: any) => {
    try {

        const { subject_ids, chapter_ids } = data;


        const objectIdSubIds = subject_ids?.map((eachId: any) => new mongoose.Types.ObjectId(eachId));
        const objectIdChapterIds = chapter_ids?.map((eachId: any) => new mongoose.Types.ObjectId(eachId));


        const chapterQuery = [];

        if (objectIdChapterIds?.length) {
            chapterQuery.push({ $match: { "chapters._id": { $in: objectIdChapterIds } } });
        };


        const getSubjectsData = await subjectsColln.aggregate([
            {
                $match: {
                    _id: { $in: objectIdSubIds }
                }
            },
            { $unwind: "$chapters" },
            ...chapterQuery,
            {
                $group: {
                    _id: "$_id",
                    name: { $first: "$name" },
                    chapters: { $addToSet: "$chapters" }
                }
            }
        ]);

        console.log(getSubjectsData, subjectsColln, "subjectsColln>>>>>>>>>>>");

        const subjectObj: any = {};
        const chapterObj: any = {};

        console.log(getSubjectsData);

        getSubjectsData?.map((eachSub) => {

            const { _id, name, chapters } = eachSub;

            subjectObj[_id?.toString()] = name;

            chapters?.map((eachChap: any) => {

                const { _id: chapId, chap_name } = eachChap;

                chapterObj[chapId?.toString()] = chap_name;

            });

        });



        return { subjectObj, chapterObj };
    }
    catch (error: any) {
        console.log("getAllNamesService: ", error.message);
        return { sts: 500, errMsg: error.message };
    }
};


export const deleteUserTestResponseService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { test_response_ids } = data;


        const objectIdTestResponseIds = test_response_ids?.map((eachId: any) => new mongoose.Types.ObjectId(eachId));

        const updateData = await UserTestResponseColln.deleteMany({ _id: { $in: objectIdTestResponseIds } });



        return res.status(200).send({ status: 200, data: updateData });
    }
    catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};




