package com.linkflow.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI linkFlowOpenAPI() {
        final String bearerScheme = "bearerAuth";
        final String cookieScheme = "cookieAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("LinkFlow URL Shortener API")
                        .version("1.0.0")
                        .description("Production-style URL Shortener SaaS REST API with JWT authentication, custom aliases, expiration controls, and click analytics.")
                        .contact(new Contact().name("LinkFlow Engineering")))
                .addSecurityItem(new SecurityRequirement().addList(bearerScheme).addList(cookieScheme))
                .components(new Components()
                        .addSecuritySchemes(bearerScheme, new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT"))
                        .addSecuritySchemes(cookieScheme, new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("linkflow_token")));
    }
}
