import express from "express";
import { insertAllQuestionsService, addSubjectService, addChaptersService, updateChaptersService, deleteChaptersService, getChaptersService, getSubjectsService, signInService, getTestQuestionsService, getTestListingQuestionsService, updateUserTestResponseService, updateQuesService, generateQuestionsByAIService, getChapterWiseScoresService, getAdminQuestionsListingService, deleteUserTestResponseService, signUpService } from "./controllers/questionController";




const app = express();



app.post('/insertBulkQuestions', insertAllQuestionsService);
app.post('/insertBulkSubjects', addSubjectService);
app.post('/addChapterSubject', addChaptersService);
app.put('/updateChapterSubject', updateChaptersService);
app.delete('/deleteChapterSubject', deleteChaptersService);
app.post('/getChapterSubject', getChaptersService);
app.post('/getSubjects', getSubjectsService);
app.post('/signin', signInService);
app.post('/signup', signUpService);
app.post('/getTestQuestions', getTestQuestionsService);
app.post('/getTestListings', getTestListingQuestionsService);
app.put('/updateTestResponse', updateUserTestResponseService);
app.put('/updateQuestions', updateQuesService);
app.post('/generateQuestionsByAI', generateQuestionsByAIService);
app.post('/getChapterWiseScores', getChapterWiseScoresService);
app.post('/getAdminQuestionsListing', getAdminQuestionsListingService);
app.post('/deleteUserTestResponses', deleteUserTestResponseService);




export = app;




