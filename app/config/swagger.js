const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "BingeEzy API Documentation",
      version: "1.0.0",
      description: "API docs for your Movie Ticket Booking Application",
    },

    // ⭐ Global Bearer Authorization added ✔
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },

    // ⭐ Apply Bearer auth to all protected routes by default
    security: [
      { BearerAuth: [] }
    ],

    servers: [
      { url: "http://localhost:5000" },
    ],
  },

  

  // ⭐ Scan all routes & controllers for Swagger comments
  apis: [
    "./app/routes/users.js",
     "./app/routes/auth.js",
     "./app/routes/bookings.js",
     "./app/routes/events.js",
      "./app/routes/home.js",
      "./app/routes/infoRoutes.js",
      "./app/routes/movies.js",
      "./app/routes/plays.js",
      "./app/routes/searchRouter.js",
      "./app/routes/sports.js",
      "./app/routes/support.js",
      "./app/routes/theaters.js",
      "./app/routes/user/userRoutes.js",
        "./app/routes/admin/booking.js",
          "./app/routes/admin/dashboardRoutes.js",
            "./app/routes/admin/support.js",
              "./app/routes/admin/venueRoutes.js",
    
    "./app/controllers/*.js",
  ],
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = { swaggerUi, swaggerSpec };
