import type { Meta, StoryObj } from "@storybook/nextjs";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toArrFromList } from "@/utils/string";
import { AllowedDomainsSetting } from "./AllowedDomainsSetting";

const meta = {
  component: Story,
  title: "Project/Settings/AllowedDomains",
} satisfies Meta<typeof Story>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoDomains: Story = {
  args: { domains: "" },
};

export const AllDomains: Story = {
  args: { domains: "*" },
};

export const FewDomains: Story = {
  args: { domains: "example.com, *.example.com, localhost:3000" },
};

export const ManyDomains: Story = {
  args: {
    domains: Array.from({ length: 40 }, (_, i) => `app-${i}.example.com`).join(
      ", ",
    ),
  },
};

function Story(props: { domains: string }) {
  const [savedDomains, setSavedDomains] = useState(() =>
    toArrFromList(props.domains),
  );
  const form = useForm({ defaultValues: { domains: props.domains } });

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 py-6">
      <Controller
        control={form.control}
        name="domains"
        render={({ field }) => (
          <AllowedDomainsSetting
            errorText={undefined}
            handleSubmit={form.handleSubmit((values) =>
              setSavedDomains(toArrFromList(values.domains)),
            )}
            isUpdatingProject={false}
            onChange={field.onChange}
            savedDomains={savedDomains}
            value={field.value}
          />
        )}
      />
    </div>
  );
}
