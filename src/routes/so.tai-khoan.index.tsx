import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address of the account page: keep it working by sending visitors to the staff accounts page.
export const Route = createFileRoute("/so/tai-khoan/")({
  beforeLoad: () => {
    throw redirect({ to: "/so/tai-khoan/nhan-su", statusCode: 301 });
  },
});
