const { queryResult, asyncHandler } = require("./db-helpers");

var express = require("express");
var app = express();
var bodyParser = require("body-parser");
var mongoose = require("mongoose");
var methodOverride = require("method-override");
var expressSanitizer = require("express-sanitizer");

// The connection is opened before listening below.

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(expressSanitizer());
app.use(methodOverride("_method"));

var blogSchema = new mongoose.Schema({
  title: String,
  image: String,
  body: String,
  created: { type: Date, default: Date.now },
});
var Blog = mongoose.model("Blog", blogSchema);

// Blog.create({
//     title: "first blog",
//     image: "https://images.unsplash.com/photo-1546539782-6fc531453083?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=800&q=60",
//     body: "This is my first blog"
// });

//RESTful routes
app.get("/", function (req, res) {
  res.redirect("/blogs");
});
//index route
app.get(
  "/blogs",
  asyncHandler(async function (req, res) {
    {
      const [err, blogs] = await queryResult(Blog.find({}));

      if (err) {
        console.log("Error");
      } else {
        res.render("index", { blogs: blogs });
      }
    }
  }),
);

//new route
app.get("/blogs/new", function (req, res) {
  res.render("new");
});

//create route
app.post(
  "/blogs",
  asyncHandler(async function (req, res) {
    req.body.blog.body = req.sanitize(req.body.blog.body); //first body is whatever coming from the form
    //create blog
    {
      const [err, newBlog] = await queryResult(Blog.create(req.body.blog));

      if (err) {
        res.render("new");
      } else {
        //then redirect to index
        res.redirect("/blogs");
      }
    }
  }),
);

//show route
app.get(
  "/blogs/:id",
  asyncHandler(async function (req, res) {
    {
      const [err, foundBlog] = await queryResult(Blog.findById(req.params.id));

      if (err || !foundBlog) {
        //console.log(err);
        res.redirect("/blogs");
      } else {
        res.render("show", { blog: foundBlog });
      }
    }
  }),
);

//edit route
app.get(
  "/blogs/:id/edit",
  asyncHandler(async function (req, res) {
    {
      const [err, foundBlog] = await queryResult(Blog.findById(req.params.id));

      if (err || !foundBlog) {
        res.redirect("/blogs");
      } else {
        res.render("edit", { blog: foundBlog });
      }
    }
  }),
);

//update route
app.put(
  "/blogs/:id",
  asyncHandler(async function (req, res) {
    req.body.blog.body = req.sanitize(req.body.blog.body); //first body is whatever coming from the form
    {
      const [err, updatedBlog] = await queryResult(
        Blog.findByIdAndUpdate(req.params.id, req.body.blog),
      );

      if (err) {
        res.redirect("/blogs");
      } else {
        res.redirect("/blogs/" + req.params.id);
      }
    }
  }),
);

//destroy route
app.delete(
  "/blogs/:id",
  asyncHandler(async function (req, res) {
    //destroy blog
    {
      const [err] = await queryResult(Blog.findByIdAndDelete(req.params.id));

      if (err) {
        res.redirect("/blogs");
      } else {
        res.redirect("/blogs");
      }
    }
  }),
);

if (require.main === module) {
  mongoose
    .connect(process.env.DATABASEURL || "mongodb://127.0.0.1:27017/analyst")
    .then(() =>
      app.listen(process.env.PORT || 3000, process.env.IP, () => {
        console.log("Server has started.");
      }),
    )
    .catch(() => {
      console.error("Database connection failed; server was not started.");
      process.exitCode = 1;
    });
}

module.exports = app;
