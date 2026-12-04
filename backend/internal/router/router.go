package router

import (
	"database/sql"
	"net/http"

	"golang-ex/internal/handler"
	"golang-ex/internal/repository"

	"github.com/gin-contrib/sessions"
	"github.com/gin-contrib/sessions/cookie"
	"github.com/gin-gonic/gin"
)

func New(db *sql.DB) *gin.Engine {
	r := gin.Default()

	store := cookie.NewStore([]byte("rahasia-super-aman-32-karakter!!"))
	store.Options(sessions.Options{
		Path:     "/",
		MaxAge:   3600 * 24, // 24 jam
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
	r.Use(sessions.Sessions("session_id", store))

	authRepo := repository.NewUserRepository(db)
	authHandler := handler.NewAuthHandler(authRepo)

	r.GET("/health", func(c *gin.Context) {
		if err := db.PingContext(c.Request.Context()); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "db tidak tersedia"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	v1 := r.Group("/api/v1")
	{
		v1.POST("/auth/register", authHandler.Register)
		v1.POST("/auth/login", authHandler.Login)

		// products := v1.Group("/products")
		// {
		// 	products.POST("", productHandler.Create)
		// 	products.GET("/auth/me")

		// 	products.POST("/scans")
		// 	products.POST("/scans/:id")
		// 	products.POST("/scans/:id/refresh")

		// 	products.GET("/reports")
		// 	products.GET("/reports/{id}")
		// 	products.GET("/me/reports")
		// 	products.GET("/me/reports/{id}")

		// 	products.POST("/admin/reports")
		// 	products.PATCH("/me/reports/{id}")
		// }
	}

	return r
}
