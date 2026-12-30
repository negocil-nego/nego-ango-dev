package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.common.auth.UserResponse;

/** A conta acabada de criar. A senha só se vê aqui. */
record NewAccount(UserResponse user, String password) {
}
