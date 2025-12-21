import express from "express";
import { insertAllQuestionsService, addSubjectService, addChaptersService, updateChaptersService, deleteChaptersService, getChaptersService, getSubjectsService } from "./controllers/questionController";




const app = express();



app.post('/insertBulkQuestions', insertAllQuestionsService);
app.post('/insertBulkSubjects', addSubjectService);
app.post('/addChapterSubject', addChaptersService);
app.put('/updateChapterSubject', updateChaptersService);
app.delete('/deleteChapterSubject', deleteChaptersService);
app.post('/getChapterSubject', getChaptersService);
app.post('/getSubjects', getSubjectsService);




export = app;




