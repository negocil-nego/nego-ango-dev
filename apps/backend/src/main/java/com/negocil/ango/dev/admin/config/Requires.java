package com.negocil.ango.dev.admin.config;

import com.negocil.ango.dev.common.auth.Permission;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** As permissões que abrem uma rota de administração. Basta ter uma delas. */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Requires {

	Permission[] value();

}
