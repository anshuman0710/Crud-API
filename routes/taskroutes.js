const express=require("express");

const router=express.Router();

const{

getTasks,
getTask,
createTask,
updateTask,
deleteTask

}=require("../controllers/taskControllers");

router.get("/",getTasks);

router.get("/:id",getTask);

router.post("/",createTask);

router.put("/:id",updateTask);

router.delete("/:id",deleteTask);

module.exports=router;