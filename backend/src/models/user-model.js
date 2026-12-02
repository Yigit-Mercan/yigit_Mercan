import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Düz parola asla saklanmaz: alan adı da hash olduğunu söyler
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      // Hash ve __v hiçbir yanıta sızmasın (register, login, /me ...)
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);
