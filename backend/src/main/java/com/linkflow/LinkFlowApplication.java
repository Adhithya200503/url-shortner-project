package com.linkflow;

import com.linkflow.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class LinkFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(LinkFlowApplication.class, args);
    }
}
