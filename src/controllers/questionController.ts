import { Request, Response } from "express";
import questionColln from "../schemas/questionSchema";
import subjectsColln from "../schemas/subjectSchema";
import mongoose from "mongoose";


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
        res.status(500).json({ message: "Unknown error occurred" });
    }
};


export const addSubjectService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const insertData = await subjectsColln.insertMany(data);

        return res.status(200).send({ data: insertData.length });
    }
    catch (error: any) {
        res.status(500).json({ message: "Unknown error occurred" });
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
        res.status(500).json({ message: "Unknown error occurred" });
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
        res.status(500).json({ message: "Unknown error occurred" });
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
        res.status(500).json({ message: "Unknown error occurred" });
    }
};


export const getChaptersService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;

        const { subject_id } = params;


        const insertData = await subjectsColln.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(subject_id)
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


        return res.status(200).send({ data: insertData });
    }
    catch (error: any) {
        res.status(500).json({ message: "Unknown error occurred" });
    }
};

export const getSubjectsService = async (req: Request, res: Response) => {
    try {
        const data = req.body;
        const params: any = req.query;


        const insertData = await subjectsColln.aggregate([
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
        res.status(500).json({ message: "Unknown error occurred" });
    }
};



