#RESTful Routing

#Introduction
* Define REST and explain WHY it matters
* List all 7 RESTful routes
* Show example of RESTful routing in practice

#Blog Index
* Setup the Blog App
* Create the Blog model
* Add INDEX route and template

#Basic Layout
* Add Header and Footer Partials
* Include Semantic UI
* Add Simple Nav

#Putting the C in CRUD
* Add NEW route
* Add NEW template
* Add CREATE route
* Add CREATE template

#SHOWtime
* Add Show route
* Add Show template
* Add links to show page
* Style show template

#Edit/Update
* Add Edit Route
* Add Edit Form
* Add Update Route
* Add Update Form
* Add Method-Override

#DESTROYYYYYY
* Add Destroy Route
* Add Edit and Destroy Links

#Final Updates
* Sanitize blog body
* Style Index
* Update REST Table


## Database security update (December 2026)

Requires Node.js 20.19+ (Node 24 recommended). Mongoose 9.13.4+ uses the patched
MongoDB 7.9 driver. Database routes use promises and supported delete APIs, and
Express 4 forwards asynchronous failures. Startup waits for the database connection.
Set `DATABASEURL`, `PORT`, and optionally `IP` for your environment.

```sh
npm ci
TEST_DATABASE_URL=mongodb://127.0.0.1:27017 npm run test:security
```

The tests create and drop a uniquely named `security_test_*` database and verify
blog creation, sanitization, read, update, delete, and invalid-ID handling. Validated
with Node 24 and MongoDB 8.2.3; `npm audit` reports zero known vulnerabilities.
This tutorial has no access-control layer; do not expose write routes publicly
without authentication and authorization. Clearing dependency alerts is not a
complete application-security audit.
