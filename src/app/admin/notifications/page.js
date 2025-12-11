"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/ui-components/admin-sidebar";
import { Card, CardContent } from "@/components/ui/card";

import {
  Bell,
  UserPlus,
  PackagePlus,
  Package,
  Receipt,
  Clock,
  Check,
  Trash2,
  Send,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUserStore } from "@/store/user-store";
import { toast } from "sonner";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8989/aimdev";

export default function AdminNotifications() {
  const [activeTab] = useState("notifications");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const token = useUserStore((state) => state.token);

  useEffect(() => {
    if (!token) return;
    loadNotifications();
  }, [token]);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications/me/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.message) return setNotifications([]);

      setNotifications(
        data.map((n) => ({
          id: n.statusId,
          type: n.type,
          title: n.title,
          message: n.message,
          isRead: n.isRead,
          createdAt: n.createdAt,

          // New fields
          orderId: n.orderId,
          totalAmount: n.totalAmount,
          productId: n.productId,
          productName: n.productName,
          imageUrl: n.productImageUrl || n.imageUrl,
          buyerName: n.triggerUserName,
          sellerId: n.sellerId,
          sellerName: n.sellerName,
          sellerEmail: n.sellerEmail,
        }))
      );
    } catch {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const deleteNotification = async (id) => {
    await fetch(`${API_BASE_URL}/api/notifications/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const markAllAsRead = async () => {
    await fetch(`${API_BASE_URL}/api/notifications/me/read-all`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const getIcon = (type) => {
    switch (type) {
      case "SELLER_REGISTERED":
        return <UserPlus className="h-6 w-6 text-blue-700" />;
      case "PRODUCT_ADDED":
        return <PackagePlus className="h-6 w-6 text-green-700" />;
      case "PRODUCT_UPDATED":
        return <Package className="h-6 w-6 text-orange-600" />;
      case "ORDER_PLACED":
        return <Receipt className="h-6 w-6 text-purple-600" />;
      default:
        return <Bell className="h-6 w-6 text-gray-500" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const filteredList =
    filter === "read"
      ? notifications.filter((n) => n.isRead)
      : filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading…
      </div>
    );

  return (
    <div className="flex min-h-screen bg-gray-100">
  <AdminSidebar activeTab={activeTab} />

  <main className="flex-1 p-8">
    {/* HEADER */}
    <div className="flex justify-between mb-6">
      <h1 className="text-2xl font-bold">Notifications</h1>

      <div className="flex gap-2">
        <Link href="/admin/send-notification">
          <Button className="bg-primary text-white">
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        </Link>

        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            <Check className="h-4 w-4 mr-1" /> Mark All
          </Button>
        )}
      </div>
    </div>

    {/* FILTERS */}
    <div className="flex gap-3 mb-6">
      <Button
        size="sm"
        variant={filter === "all" ? "default" : "outline"}
        onClick={() => setFilter("all")}
      >
        All
      </Button>
      <Button
        size="sm"
        variant={filter === "unread" ? "default" : "outline"}
        onClick={() => setFilter("unread")}
      >
        Unread ({unreadCount})
      </Button>
      <Button
        size="sm"
        variant={filter === "read" ? "default" : "outline"}
        onClick={() => setFilter("read")}
      >
        Read
      </Button>
    </div>

    {/* NOTIFICATION LIST */}
    <div className="space-y-4">
      {filteredList.map((n) => (
        <Card
          key={n.id}
          className={`flex gap-4 p-4 shadow-sm border rounded-lg transition ${
            !n.isRead ? "bg-blue-50 border-blue-300" : "bg-white"
          }`}
        >
          {/* Product Image */}
          {n.imageUrl && (
            <img
              src={n.imageUrl}
              alt="Product"
              className="w-20 h-20 rounded-md object-cover border"
            />
          )}

          <div className="flex-1">
            {/* Title + Icon */}
            <div className="flex items-center gap-2">
              {getIcon(n.type)}
              <h3 className="font-semibold">{n.title}</h3>
            </div>

            {/* Message */}
            <p className="text-sm text-gray-700 mt-1">{n.message}</p>

            {/* EXTRA DATA */}
            <div className="mt-2 text-sm space-y-1">
              {n.orderId && (
                <p>
                  Order:{" "}
                  <strong className="text-purple-700">#{n.orderId}</strong>
                </p>
              )}

              {n.buyerName && (
                <p>
                  Buyer: <strong>{n.buyerName}</strong>
                </p>
              )}

              {n.productName && (
                <p className="text-green-700">
                  Product: <strong>{n.productName}</strong>
                </p>
              )}

              {n.sellerName && (
                <p className="text-blue-700">
                  Seller:{" "}
                  <strong>
                    {n.sellerName}
                    {n.sellerId ? ` (${n.sellerId})` : ""}
                  </strong>
                </p>
              )}

              {n.totalAmount && (
                <p>
                  Amount: <strong>₹{n.totalAmount}</strong>
                </p>
              )}
            </div>

            {/* TIMESTAMP */}
            <p className="text-xs text-gray-400 mt-3">
              {new Date(n.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>

            {/* ACTION BUTTONS */}
            <div className="flex gap-2 mt-3">
              {!n.isRead && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markAsRead(n.id)}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Read
                </Button>
              )}

              <Button
                size="sm"
                variant="ghost"
                className="text-red-600"
                onClick={() => deleteNotification(n.id)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </div>
          </div>
        </Card>
      ))}

      {filteredList.length === 0 && (
        <div className="text-center text-gray-500 py-10">
          <Bell className="h-10 w-10 opacity-50 mx-auto mb-2" />
          No notifications…
        </div>
      )}
    </div>
  </main>
</div>
  );
}