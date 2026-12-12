package com.paginaweb.back;

import com.paginaweb.back.repositories.MatchRepository;
import com.paginaweb.back.repositories.PlayerRepository;
import com.paginaweb.back.repositories.TournamentRepository;
import com.paginaweb.back.Auth.AuthController;
import com.paginaweb.back.Auth.AuthController.LoginRequest;
import com.paginaweb.back.controllers.MatchController;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {
	"spring.datasource.url=jdbc:h2:mem:tesys-test;DB_CLOSE_DELAY=-1",
	"spring.datasource.username=sa",
	"spring.datasource.password=",
	"spring.datasource.driver-class-name=org.h2.Driver",
	"spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
	"spring.jpa.hibernate.ddl-auto=create-drop",
	"app.auth.username=admin",
	"app.auth.password=test-password",
	"app.jwt.secret=dGVzdC1zZWNyZXQtdGhhdC1pcy1sb25nLWVub3VnaC1mb3ItaHMyNTY="
})
@AutoConfigureMockMvc
class BackApplicationTests {
	@Autowired
	private AuthController authController;

	@Autowired
	private PlayerRepository playerRepository;

	@Autowired
	private TournamentRepository tournamentRepository;

	@Autowired
	private MatchRepository matchRepository;

	@Autowired
	private MatchController matchController;

	@Autowired
	private ObjectMapper objectMapper;

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void loginRequiresConfiguredCredentials() throws Exception {
		var wrongPassword = authController.login(new LoginRequest("admin", "wrong-password"));
		org.assertj.core.api.Assertions.assertThat(wrongPassword.getStatusCode().value()).isEqualTo(401);

		var unknownUser = authController.login(new LoginRequest("other-user", "wrong-password"));
		org.assertj.core.api.Assertions.assertThat(unknownUser.getStatusCode().value()).isEqualTo(401);

		var validCredentials = authController.login(new LoginRequest("admin", "test-password"));
		org.assertj.core.api.Assertions.assertThat(validCredentials.getStatusCode().value()).isEqualTo(200);
		org.assertj.core.api.Assertions.assertThat(validCredentials.getBody()).isInstanceOf(java.util.Map.class);
		var responseBody = (java.util.Map<?, ?>) validCredentials.getBody();
		org.assertj.core.api.Assertions.assertThat(responseBody.get("token")).isInstanceOf(String.class);
		org.assertj.core.api.Assertions.assertThat(responseBody.get("username")).isEqualTo("admin");
		org.assertj.core.api.Assertions.assertThat(responseBody.get("roles")).isEqualTo(java.util.List.of("ADMIN"));
	}

	@Test
	@Transactional
	void adminCanCreateUpdateAndDeletePlayersWithValidatedRequests() throws Exception {
		var unauthenticatedResponse = mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/players")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{}"))
				.andReturn()
				.getResponse();
		org.assertj.core.api.Assertions.assertThat(unauthenticatedResponse.getStatus()).isEqualTo(403);

		var loginResponse = authController.login(new LoginRequest("admin", "test-password"));
		var responseBody = (java.util.Map<?, ?>) loginResponse.getBody();
		String token = (String) responseBody.get("token");
		String validRequest = """
				{"name":"Test Player","country":"Argentina","birthDate":"2000-01-02",
				"hand":"Derecha","ranking":50,"circuit":"ATP","imageUrl":null,
				"photoAuthor":null,"photoLicense":null,"photoSource":null,"description":"Test"}
				""";

		var created = mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/players")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content(validRequest))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isCreated())
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header().exists("Location"))
				.andReturn();
		String id = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asString();
		String updateRequest = validRequest.replace("Test Player", "Updated Player");

		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/players/{id}", id)
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content(updateRequest))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isOk())
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.name")
						.value("Updated Player"));

		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/players/{id}", id)
						.header("Authorization", "Bearer " + token))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isNoContent());
		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/players/{id}", id)
						.header("Authorization", "Bearer " + token))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isNotFound());
		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/players/{id}", id)
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content(updateRequest))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isNotFound());

		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/players")
						.header("Authorization", "Bearer " + token)
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"name":" ","country":"Argentina","birthDate":"2000-01-02",
								"hand":"Derecha","ranking":0,"circuit":"ATP"}
								"""))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status().isBadRequest())
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
						.string(org.hamcrest.Matchers.containsString("El nombre es obligatorio")))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
						.string(org.hamcrest.Matchers.containsString("El ranking debe ser al menos 1")));
	}

	@Test
	void playerWithMatchHistoryCannotBeDeleted() throws Exception {
		var tokenResponse = authController.login(new LoginRequest("admin", "test-password"));
		String token = (String) ((java.util.Map<?, ?>) tokenResponse.getBody()).get("token");
		var alcaraz = playerRepository.findByName("Carlos Alcaraz").orElseThrow();

		mockMvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(
						"/api/players/{id}", alcaraz.getId())
						.header("Authorization", "Bearer " + token))
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.status()
						.isConflict())
				.andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath("$.message")
						.exists());
	}

	@Test
	void seedsPlayersTournamentsAndMatch() {
		org.assertj.core.api.Assertions.assertThat(playerRepository.count()).isEqualTo(6);
		org.assertj.core.api.Assertions.assertThat(tournamentRepository.count()).isGreaterThanOrEqualTo(4);
		org.assertj.core.api.Assertions.assertThat(tournamentRepository
				.findByCategory(com.paginaweb.back.models.Tournament.Category.GRAND_SLAM)).hasSize(4);
		org.assertj.core.api.Assertions.assertThat(matchRepository.count()).isEqualTo(6);

		var alcaraz = playerRepository.findByName("Carlos Alcaraz").orElseThrow();
		org.assertj.core.api.Assertions.assertThat(alcaraz.getBirthDate())
				.isEqualTo(java.time.LocalDate.of(2003, 5, 5));
		org.assertj.core.api.Assertions.assertThat(alcaraz.getCircuit())
				.isEqualTo(com.paginaweb.back.models.Player.Circuit.ATP);
		org.assertj.core.api.Assertions.assertThat(alcaraz.getImageUrl())
				.isEqualTo("/jugadores/alcaraz.jpg");
	}

	@Test
	void headToHeadReturnsRealMatchesAndWinCounts() {
		var alcaraz = playerRepository.findByName("Carlos Alcaraz").orElseThrow();
		var djokovic = playerRepository.findByName("Novak Djokovic").orElseThrow();

		var response = matchController.getHeadToHead(alcaraz.getId(), djokovic.getId()).getBody();

		org.assertj.core.api.Assertions.assertThat(response).isNotNull();
		org.assertj.core.api.Assertions.assertThat(response.winsA()).isEqualTo(2);
		org.assertj.core.api.Assertions.assertThat(response.winsB()).isEqualTo(1);
		org.assertj.core.api.Assertions.assertThat(response.matches()).hasSize(3);
		org.assertj.core.api.Assertions.assertThat(response.matches().get(0).date())
				.isEqualTo(java.time.LocalDate.of(2024, 7, 14));
	}

	@Test
	void playerAndTournamentJsonIncludeIds() throws Exception {
		var alcaraz = playerRepository.findByName("Carlos Alcaraz").orElseThrow();
		var wimbledon = tournamentRepository.findByName("Wimbledon").orElseThrow();
		var playerJson = objectMapper.readTree(objectMapper.writeValueAsString(alcaraz));
		var tournamentJson = objectMapper.readTree(objectMapper.writeValueAsString(wimbledon));

		org.assertj.core.api.Assertions.assertThat(playerJson.hasNonNull("id")).isTrue();
		org.assertj.core.api.Assertions.assertThat(playerJson.get("birthDate").asString())
				.isEqualTo("2003-05-05");
		org.assertj.core.api.Assertions.assertThat(tournamentJson.hasNonNull("id")).isTrue();
		org.assertj.core.api.Assertions.assertThat(tournamentJson.get("city").asString()).isEqualTo("Londres");
		org.assertj.core.api.Assertions.assertThat(tournamentJson.get("surface").asString()).isEqualTo("Césped");
		org.assertj.core.api.Assertions.assertThat(tournamentJson.get("months").asString()).isEqualTo("Junio - Julio");
	}
}
