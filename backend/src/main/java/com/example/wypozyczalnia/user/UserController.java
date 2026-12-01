package com.example.wypozyczalnia.user;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
class UserController {

	private final AppUserRepository users;

	UserController(AppUserRepository users) {
		this.users = users;
	}

	@GetMapping
	List<UserResponse> list() {
		return users.findAll(Sort.by("id")).stream().map(u -> new UserResponse(u.getId(), u.getName())).toList();
	}

	record UserResponse(Long id, String name) {
	}

}
