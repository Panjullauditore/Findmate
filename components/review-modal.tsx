"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

interface ReviewModalProps {
  reviewedId: string;
  reviewedName: string;
}

export function ReviewModal({ reviewedId, reviewedName }: ReviewModalProps) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [gameId, setGameId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: gamesRes } = useQuery({
    queryKey: ["games"],
    queryFn: async () => {
      const res = await fetch("/api/games");
      return res.json();
    },
  });

  const games = gamesRes?.data || [];

  const handleSubmit = async () => {
    if (!gameId) {
      toast.error("Please select a game first.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewedId,
          gameId,
          rating,
          comment,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit review");

      toast.success("Review submitted!");
      setOpen(false);
      setRating(5);
      setComment("");
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Star className="h-4 w-4 mr-2" />
        Review Player
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Rate {reviewedName}</DialogTitle>
          <DialogDescription>
            Leave a truthful review about your recent games with this player.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Game Played</label>
            <Select 
              value={gameId} 
              onValueChange={(val) => setGameId(val || "")}
              items={games.map((g: any) => ({ label: g.name, value: g.id }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select the game you played together" />
              </SelectTrigger>
              <SelectContent>
                {games.map((g: any) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Rating</label>
            <div className="flex gap-1" onMouseLeave={() => setHoveredRating(0)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 focus:outline-none transition-colors"
                  onMouseEnter={() => setHoveredRating(star)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= (hoveredRating || rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {rating === 1 && "Toxic, threw the game, or disconnected."}
              {rating === 2 && "Poor communication or playstyle."}
              {rating === 3 && "Average teammate, okay games."}
              {rating === 4 && "Great communication and skills."}
              {rating === 5 && "Incredible teammate, highly recommend!"}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Comment (Optional)</label>
            <Textarea
              placeholder="What went well or wrong?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={isSubmitting || !gameId} onClick={handleSubmit}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
