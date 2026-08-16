const express = require("express");           //requires express module it return a factory function that by calling it it returns express app
const app = express();                           //the function returns express app
const fs = require("node:fs/promises")
const path = require("node:path")
const fullPath = path.resolve("users.json")

//reading users file 
async function readUsers() {
    try {
        const data = await fs.readFile(fullPath, { "encoding": "utf-8" })
        const users = JSON.parse(data)
        return users;
    } catch (error) {
        return []
    }

}

//saving users 
async function saveUsers(users) {
    return fs.writeFile(fullPath, JSON.stringify(users, null, 2))
}




app.use(express.json());                     //middle ware for parsing req body


////get all users
app.get("/user", async (req, res) => {
    const users = await readUsers()
    return res.json(({ message: "success", users }))
})





///////adding a user


app.post("/user", async (req, res) => {
    const { name, age, email } = req.body;

    const users = await readUsers();

    const existedEmail = users.find(
        (user) => user.email === email
    );

    if (existedEmail) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }
    const addedUser = {                // adding the new user including user id
        id: Date.now().toString(),
        name: name,
        email: email,
        age:Number(age) 
    }
    users.push(addedUser)
    await saveUsers(users)
    res.status(201).json({
        message: "User added successfully",
        user: addedUser
    });
});

////getting a user by his name

app.get('/user/getByName', async (req, res) => {

    const { name } = req.query;
    if (!name) {
        return res.status(400).json({ message: "Name query parameter is required" });
    }
    const users = await readUsers()
    let matchedUsers = users.filter((user) => user.name.toLowerCase() == name.toLowerCase())

    if (!matchedUsers.length) {
        return res.status(404).json({ message: "user not found" })
    }

    console.log(matchedUsers)
    res.status(200).json(matchedUsers)
})



//filtering users by minumum age

app.get('/user/filter', async (req, res) => {
    const users = await readUsers()
    const { minAge } = req.query;
    const minage = Number(minAge)
    console.log(req.query)
    const filteredUsers = users.filter((user) => user.age >= minage)
    if (!filteredUsers.length) {
        return res.status(404).json({ message: "no user found" })

    }
    res.status(200).json(filteredUsers)

})


//////get user by id

app.get("/user/:id", async (req, res) => {

    const id = req.params.id
    const users = await readUsers()
    const user = users.find((user) => user.id == id)
    if (!user) {

        return res.status(404).json({ message: "user doesn't exist" })
    }

    return res.status(200).json(({ message: "success", user }))
})

//////deleting user 

app.delete("/user{/:id}", async (req, res) => {
    console.log(req.params?.id)
    const id = req.params?.id || req.body?.id;
    if (!id) {
        return res.status(400).json({
            message: "User ID is required"
        });
    }
    const users = await readUsers()
    let userIndex = users.findIndex((user) => user.id == id)
    if (userIndex == -1) {
        return res.status(404).json({ message: "user ID not found" })

    }
    users.splice(userIndex, 1)
    await saveUsers(users)
    return res.status(200).json(({ message: "user deleted" }))

});

////updating user

app.patch('/user/:id', async (req, res) => {
    if (req.body === undefined) {
        return res.status(400).json({ message: "body data is required" })

    }
    const { name, age, email } = req.body
    console.log(email)
    const id = req.params.id
    const users = await readUsers()
    const user = users.find((user) => user.id == id)
    if (!user) {

        return res.status(404).json({ message: "user doesn't exist" })
    }
    if (email && users.some((user) => user.email == email && user.id != id)) {
        return res.status(400).json({ message: "it is somone's else email" })

    }
    if (email) user.email = email
    if (name) user.name = name
    if (age) user.age = Number(age)

    await saveUsers(users)
    return res.status(200).json(({ message: "user updated successfully",user }))

})




app.use((req, res) => {
    console.log("invalid url")
    return res.status(404).json({ message: "invalid url" })
})
app.listen(3000, () => {
    console.log("server running on port 3000");
});