//const { faker } = require("@faker-js/faker");
//const mysql=require("mysql2");
//const express = require("express");
//const path = require("path");
import { faker } from "@faker-js/faker";
import mysql from "mysql2/promise";
import express from "express";

import * as path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const methodOverride = await import("method-override");
//const methodOverride = require("method-override");
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(methodOverride.default("_method"));
app.use(express.urlencoded({ extended: true })); // to parse form data
/*
async function main() {
  const connection = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "delta_app",
  });

  //let q = "show tables";
  // let q = 'insert into user(id,username,email,password) values(?,?,?,?)';
  // let user=['12a',"abc","abc@.com","passw"];

    // let users = [
    //  ["12b", "abcd", "abcd@.com", "passwr"],
    //  ["12c", "abcde", "abcde@.com", "passwrd"],
    //  ]; 

   let q = "insert into user(id,username,email,password) values ?"; // for multiple users to store

  let getRandomUser = () => {
    return [
      faker.string.uuid(),
      faker.internet.username(),
      faker.internet.email(),
      faker.internet.password(),
    ];
  };

  let data = [];
  for (let i = 0; i < 100; i++) {
    data.push(getRandomUser()); //100 fake users
   
  }

  try {
    const [rows] = await connection.query(q, [data]);
    console.log(rows);
    // console.log(rows.length);
    //     console.log(rows[0]); 
  } catch (e) {
    console.log(e);
  } finally {
    await connection.end();
  }
}
 */

/* const connection = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "delta_app",
}); */

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "delta_app",
})

app.get("/", async (req, res) => {
  let q = "select count(*) from user";
  /* let q1 = "insert into user(id,username,email,password) values(?,?,?,?)";
  let user = [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ]; */
  try {
    //await connection.query(q1, user);  // if you want to add each time you refresh the page
    const [rows] = await pool.query(q);

    console.log(rows[0]["count(*)"]);
    //res.send(rows);
    res.render("home", { count: rows[0]["count(*)"] });
  } catch (e) {
    console.log(e);
    res.send(e);
  } //finally {
  // await connection.end();  // if connection.query is used
  //}
});

app.get("/user", async (req, res) => {
  let q = "select * from user";
  const [rows] = await pool.query(q);

  //res.send(rows);
  res.render("showusers", { rows });
});

//edit route
app.get("/user/:id/edit", async (req, res) => {
  let { id } = req.params;
  let q = `select * from user where id='${id}'`;
  try {
    const [rows] = await pool.query(q);
    res.render("edit", { user: rows[0] });
  } catch (e) {
    console.log(e);
  }
});

// update route
app.patch("/user/:id", async (req, res) => {
  let { id } = req.params;
  let { password: formpass, username: newuser } = req.body;
  let q = `select * from user where id='${id}'`;
  try {
    let [rows] = await pool.query(q);
    let user = rows[0];
    if (formpass != user.password) {
      //authentication step
      res.send("Password do not match");
    } else {
      let q1 = `update user set username='${newuser}' where id='${id}'`;
      try {
        await pool.query(q1);
        res.redirect("/user");
      } catch (e) {
        console.log(e);
      }
    }
  } catch (e) {
    console.log(e);
  }
});

app.get("/user/adduser", (req, res) => {
  res.render("adduser.ejs");
});

app.post("/user/adduser", (req, res) => {
  let { username, email, password } = req.body;
  let id = faker.string.uuid();
  let q = `insert into user(id,username,email,password) values('${id}','${username}','${email}','${password}')`;
  try {
    pool.query(q);
    res.redirect("/user");
    console.log("user added");
  }
  catch (e) {
    console.log(e);
  }
 
});

app.listen("8080", () => {
  console.log("server started");
});

//main();
