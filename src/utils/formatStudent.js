function formatStudent(student) {
  const data = student.toJSON();

  const baseUrl = process.env.PHOTO_URL.replace(/\/$/, "");

  return {
    id: data.id,
    photoUrl: `${baseUrl}/${data.photoPath}`,
    nisn: data.nisn,
    fullName: data.fullName,
    classroomId: data.classroomId,
    classroom: data.classroom
      ? {
          id: data.classroom.id,
          name: data.classroom.name,
        }
      : undefined,
    address: data.address,
    guardianName: data.guardianName,
    guardianPhone: data.guardianPhone,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export default formatStudent;
