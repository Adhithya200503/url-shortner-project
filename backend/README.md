# LinkFlow Backend

Spring Boot 3.5.6 REST API for the LinkFlow URL Shortener SaaS platform.

## Tech Stack
- Java 21
- Spring Web, Spring Data JPA, Spring Security, Spring Validation, Spring Boot Actuator
- PostgreSQL + Flyway database migrations (`src/main/resources/db/migration/V1__init_schema.sql`)
- JWT authentication (`jjwt` 0.12.6) via HttpOnly cookies (`linkflow_token`) and Bearer token support
- OpenAPI / Swagger UI (`springdoc-openapi-starter-webmvc-ui`)
- JUnit 5, Mockito, Spring Boot Test, H2 (PostgreSQL mode for tests)

## Local Development

1. Create a PostgreSQL database named `linkflow`.
2. Copy `.env.example` to `.env` or export the environment variables:
   - `DATABASE_URL=jdbc:postgresql://localhost:5432/linkflow`
   - `DATABASE_USERNAME=postgres`
   - `DATABASE_PASSWORD=postgres`
   - `JWT_SECRET=<at-least-64-characters>`
3. Run the application with Maven:
   ```bash
   mvn spring-boot:run
   ```
4. Open Swagger UI at `http://localhost:8080/swagger-ui.html`.

## Running Tests

```bash
mvn test
```

## Production Build

```bash
mvn clean package
```
