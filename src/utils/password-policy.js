const PASSWORD_POLICIES = {
  1: {
    pattern: /^.{5,50}$/,
    maxLength: 50,
    message: '密码长度必须在5到50个字符之间'
  },
  2: {
    pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,50}$/,
    maxLength: 50,
    message: '密码必须为8到50位，且同时包含字母和数字'
  },
  3: {
    pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,50}$/,
    maxLength: 50,
    message: '密码必须为8到50位，且同时包含字母、数字和特殊字符@$!%*#?&'
  }
}

export function getPasswordPolicy(level) {
  return PASSWORD_POLICIES[String(level)] || PASSWORD_POLICIES['1']
}

export function getPasswordPolicyError(value, level) {
  const policy = getPasswordPolicy(level)
  return policy.pattern.test(value || '') ? '' : policy.message
}
