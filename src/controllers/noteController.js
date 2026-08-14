import { prisma } from "../config/db.js";

// create note for authenticated user
export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const note = await prisma.note.create({
      data: {
        title,
        content,
        userId,
      },
    });

    return res
      .status(201)
      .json({ success: true, message: "Note added successfully", data: note });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

// get all notes for the authenticated user
export const getNote = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const notes = await prisma.note.findMany({
      where: { userId },
      select: { id: true, title: true, content: true, isCompleted: true },
    });

    return res
      .status(200)
      .json({ success: true, message: "All notes", data: notes });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

// update a specific note (by id) for the authenticated user
export const updateNote = async (req, res) => {
  try {
    const { title, content, isCompleted } = req.body;
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "Note id is required" });
    }

    const note = await prisma.note.findUnique({ where: { id } });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    if (note.userId !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const updated = await prisma.note.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(isCompleted !== undefined && { isCompleted }),
      },
    });

    return res
      .status(200)
      .json({
        success: true,
        message: "Note updated successfully",
        data: updated,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};

// delete a specific note (by id) for the authenticated user
export const deleteNote = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "Note id is required" });
    }

    const note = await prisma.note.findUnique({ where: { id } });

    if (!note) {
      return res
        .status(404)
        .json({ success: false, message: "Note not found" });
    }

    if (note.userId !== userId) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    await prisma.note.delete({ where: { id } });

    return res
      .status(200)
      .json({ success: true, message: "Note deleted successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "internal server error" });
  }
};
