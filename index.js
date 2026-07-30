const express=require('express');
const swaggerUi=require('swagger-ui-express');
const app=express();
app.use(express.json());
let tasks=[
{id:1,title:"Learn Node",done:false},
{id:2,title:"Build CRUD API",done:false},
{id:3,title:"Submit Assignment",done:false}
];
const spec={openapi:"3.0.0",info:{title:"Task API",version:"1.0"},paths:{
"/":{get:{responses:{200:{description:"OK"}}}},
"/health":{get:{responses:{200:{description:"OK"}}}},
"/tasks":{get:{responses:{200:{description:"OK"}}},post:{responses:{201:{description:"Created"}}}},
"/tasks/{id}":{get:{responses:{200:{description:"OK"}}},put:{responses:{200:{description:"OK"}}},delete:{responses:{204:{description:"Deleted"}}}}
}};
app.use('/docs',swaggerUi.serve,swaggerUi.setup(spec));
app.get('/',(req,res)=>res.json({name:"Task API",version:"1.0",endpoints:["/tasks"]}));
app.get('/health',(req,res)=>res.json({status:"ok"}));
app.get('/tasks',(req,res)=>res.json(tasks));
app.get('/tasks/:id',(req,res)=>{const t=tasks.find(x=>x.id==req.params.id);if(!t)return res.status(404).json({error:"Task not found"});res.json(t);});
app.post('/tasks',(req,res)=>{const {title}=req.body;if(!title||!title.trim())return res.status(400).json({error:"Title is required"});const t={id:tasks.length?Math.max(...tasks.map(x=>x.id))+1:1,title,done:false};tasks.push(t);res.status(201).json(t);});
app.put('/tasks/:id',(req,res)=>{const t=tasks.find(x=>x.id==req.params.id);if(!t)return res.status(404).json({error:"Task not found"});const {title,done}=req.body;if(title!==undefined){if(!title.trim())return res.status(400).json({error:"Title is required"});t.title=title;}if(done!==undefined)t.done=done;res.json(t);});
app.delete('/tasks/:id',(req,res)=>{const i=tasks.findIndex(x=>x.id==req.params.id);if(i==-1)return res.status(404).json({error:"Task not found"});tasks.splice(i,1);res.status(204).send();});
app.listen(3000,()=>console.log("Server on http://localhost:3000"));
