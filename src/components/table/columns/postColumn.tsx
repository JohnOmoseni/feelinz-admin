import { fallback_post_img } from "@/constants/icons";
import { ColumnDef } from "@tanstack/react-table";
import { PostTableAction } from "./PostTableAction";
import dayjs from "dayjs";

export const postsColumn: ColumnDef<ArticleResponse>[] = [
  {
    id: "post_pic",
    header: "Thumbnail",
    cell: ({ row }) => {
      const post = row.original;
      const post_pic = post?.image;
      return (
        <div className="w-[120px]">
          <img
            src={post_pic || fallback_post_img}
            alt={post?.title || "Post thumbnail"}
            className="w-[120px] h-[68px] rounded-md border border-border-100 object-cover bg-background-100"
          />
        </div>
      );
    },
  },
  {
    accessorKey: "post",
    header: "Post",
    cell: ({ row }) => {
      const post = row.original;

      return (
        <div className="w-full flex-column gap-1 max-w-[460px]">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground line-clamp-1">{post.title}</h3>
            {post?.channel?.name && (
              <span className="shrink-0 rounded-full border border-border bg-background-100 px-2 py-0.5 text-[11px] font-medium text-foreground-100">
                {post.channel.name}
              </span>
            )}
          </div>
          <p className="text-grey text-xs line-clamp-2">{post.caption}</p>
        </div>
      );
    },
    enableColumnFilter: true,
    filterFn: (row, _columnId, filterValue = "") => {
      const post = row.original as ArticleResponse;

      if (filterValue.toLowerCase() === "all") return true;

      return String(post?.channel?.id || "") === String(filterValue);
    },
  },
  {
    id: "created_at",
    header: "Reactions & Date",
    cell: ({ row }) => {
      const post = row.original;
      const created_at = post?.created_at ? dayjs(post.created_at).format("MMM D, YYYY") : "";
      const reactionsCount = Number(post.reactions_count);

      return (
        <div className="flex-column items-end gap-1 whitespace-nowrap">
          <p className="font-semibold text-xs text-foreground">
            {reactionsCount ?? 0}{" "}
            <span className="font-normal text-grey">
              {reactionsCount === 1 ? "reaction" : "reactions"}
            </span>
          </p>
          <span className="font-medium text-xs text-grey">{created_at}</span>
        </div>
      );
    },
  },
  {
    id: "Actions",
    header: "Actions",
    cell: ({ row }) => {
      const article = row.original;

      return <PostTableAction article={article} />;
    },
  },
];
