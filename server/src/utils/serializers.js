export function publicUser(user) {
  const value = user.toObject ? user.toObject() : user;
  delete value.password;
  return value;
}
