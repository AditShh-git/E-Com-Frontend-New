"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/ui-components/admin-sidebar";
import {
  ArrowLeft,
  Send,
  Users,
  ShoppingBag,
  Globe,
  ImageIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useUserStore } from "@/store/user-store";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8989/aimdev";

export default function SendNotification() {
  const router = useRouter();
  const [activeTab] = useState("notifications");
  const [isLoading, setIsLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const token = useUserStore((state) => state.token);

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    recipientType: "consumers",
    imageFileId: null,
  });

  const [imagePreview, setImagePreview] = useState(null);

  const icons = {
    consumers: <Users className="h-5 w-5 text-blue-600" />,
    sellers: <ShoppingBag className="h-5 w-5 text-green-600" />,
    both: <Globe className="h-5 w-5 text-purple-600" />,
  };

  const typeColor = {
    consumers: "bg-blue-100 text-blue-700",
    sellers: "bg-green-100 text-green-700",
    both: "bg-purple-100 text-purple-700",
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecipientChange = (value) => {
    setFormData((prev) => ({ ...prev, recipientType: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only images allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Max size: 5MB");
      return;
    }

    setUploadingImage(true);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${API_BASE_URL}/api/auth/file/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setFormData((p) => ({ ...p, imageFileId: data.id }));
      setImagePreview(URL.createObjectURL(file));
      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData((p) => ({ ...p, imageFileId: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.message.trim()) {
      toast.error("Fill required fields");
      return;
    }

    setIsLoading(true);

    const payload = {
      title: formData.title,
      description: formData.message,
      imageFileId: formData.imageFileId,
    };

    let endpoint = "";
    let successMessage = "";

    if (formData.recipientType === "consumers") {
      endpoint = `${API_BASE_URL}/api/admin/send/users-notification`;
      successMessage = "Sent to all consumers!";
    } else if (formData.recipientType === "sellers") {
      endpoint = `${API_BASE_URL}/api/admin/send/sellers-notification`;
      successMessage = "Sent to all sellers!";
    } else {
      endpoint = `${API_BASE_URL}/api/admin/broadcast`;
      successMessage = "Sent to all users!";
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Try again later");

      toast.success(successMessage);
      router.push("/admin/notifications");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) return <div className="p-10">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar activeTab={activeTab} />

      <main className="flex-1 p-6 lg:p-10">
        {/* Title */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Button
              variant="ghost"
              onClick={() => router.push("/admin/notifications")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <h1 className="text-2xl font-bold text-gray-900 mt-2">
              Send Notification
            </h1>
            <p className="text-sm text-gray-600">
              Notify customers & sellers instantly
            </p>
          </div>
        </div>

        {/* 🔥 Form + Preview Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT — Form */}
          <Card className="shadow-sm border">
            <CardHeader className="bg-white/40 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Send className="h-5 w-5 text-primary" /> Create Notification
              </CardTitle>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                  <Label className="text-sm font-medium">Title *</Label>
                  <Input
                    name="title"
                    placeholder="Sale Alert — 50% OFF!"
                    value={formData.title}
                    onChange={handleChange}
                  />
                </div>

                {/* Message */}
                <div>
                  <Label className="text-sm font-medium">Message *</Label>
                  <Textarea
                    name="message"
                    rows={3}
                    placeholder="Write your notification message..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-gray-400">
                    {formData.message.length}/200
                  </p>
                </div>

                {/* Upload */}
                <div>
                  <Label className="text-sm font-medium">
                    Image (optional)
                  </Label>

                  {imagePreview ? (
                    <div className="relative w-full">
                      <img
                        src={imagePreview}
                        className="rounded-lg border h-36 w-full object-cover"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={removeImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center gap-3 cursor-pointer hover:bg-gray-100">
                      <ImageIcon className="h-7 w-7 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        {uploadingImage ? "Uploading..." : "Click to upload"}
                      </span>
                      <Input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                  )}
                </div>

                {/* Recipients */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Recipients *</Label>
                  <RadioGroup
                    value={formData.recipientType}
                    onValueChange={handleRecipientChange}
                    className="gap-2"
                  >
                    {["consumers", "sellers", "both"].map((item) => (
                      <label
                        key={item}
                        className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition ${
                          formData.recipientType === item
                            ? `${typeColor[item]} border-transparent`
                            : "hover:bg-gray-100 border-gray-300"
                        }`}
                      >
                        <RadioGroupItem value={item} />
                        {icons[item]}
                        <span className="text-sm capitalize">{item}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                {/* Buttons */}
                <Button
                  type="submit"
                  disabled={isLoading || uploadingImage}
                  className="w-full"
                >
                  {isLoading ? "Sending..." : "Send Notification"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* RIGHT — Live Preview */}
          <Card className="shadow-sm border">
            <CardHeader className="bg-gray-50 border-b">
              <CardTitle className="text-sm font-medium">
                Preview Notification
              </CardTitle>
            </CardHeader>

            <CardContent className="p-6 min-h-[300px]">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white border rounded-md">
                  {icons[formData.recipientType]}
                </div>

                <div className="flex-1 space-y-2">
                  <h4 className="font-semibold text-sm text-gray-900 truncate">
                    {formData.title || "Notification Title"}
                  </h4>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {formData.message || "Message preview will appear here…"}
                  </p>

                  {imagePreview && (
                    <img
                      src={imagePreview}
                      className="rounded-lg mt-2 h-28 w-full object-cover border"
                    />
                  )}

                  <span
                    className={`inline-block text-xs mt-3 px-2 py-1 rounded-full ${typeColor[
                      formData.recipientType
                    ]}`}
                  >
                    Target: {formData.recipientType.toUpperCase()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
