package dev.velosofy.idf.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class IdfWsApplication {

    public static void main(String[] args) {
        SpringApplication.run(IdfWsApplication.class, args);
    }

}
