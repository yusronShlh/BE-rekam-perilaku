function formatTeacher(teacher) {
  if (!teacher) return null;

  const baseUrl = process.env.BASE_URL?.replace(/\/+$/, "");

  if (!baseUrl) {
    throw new Error("BASE_URL is not configured");
  }

  const data = teacher.toJSON();

  return {
    id: data.id,
    photoUrl: data.photoPath
      ? `${baseUrl}/${data.photoPath}`
      : null,
    fullName: data.fullName,
    nip: data.nip,
    phone: data.phone,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export default formatTeacher;