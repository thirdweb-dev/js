"use client";

import { CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";
import { useImperativeHandle, useRef, useState } from "react";
import { SettingsCard } from "@/components/blocks/SettingsCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { projectDomainsSchema } from "@/schema/validations";
import { joinWithComma, toArrFromList } from "@/utils/string";

export type AllowedDomainsSettingRef = {
  /** Applies what is typed in the inputs. Returns false if it is not valid. */
  applyPendingInput: () => boolean;
};

type EditingRow = { index: number; value: string; error?: string };

function toUniqueDomains(str: string) {
  return [...new Set(toArrFromList(str))];
}

function replaceAt(list: string[], index: number, value: string) {
  return list.map((item, i) => (i === index ? value : item));
}

function parseNewDomains(
  input: string,
  existing: string[],
): { domains: string[] } | { error: string } {
  const entries = toUniqueDomains(input.replace(/\s+/g, "\n"));

  if (entries.length === 0) {
    return { error: "Enter a domain" };
  }

  if (entries.includes("*")) {
    return { error: 'Select "Allow all domains" to allow every domain' };
  }

  const invalid = entries.find(
    (entry) => !projectDomainsSchema.safeParse(entry).success,
  );
  if (invalid) {
    return { error: `"${invalid}" is not a valid domain` };
  }

  const domains = entries.filter((entry) => !existing.includes(entry));
  if (domains.length === 0) {
    return { error: "Already in the list" };
  }

  return { domains };
}

function parseEditedDomain(
  editing: EditingRow,
  domains: string[],
): { domain: string } | { error: string } {
  const result = parseNewDomains(
    editing.value,
    domains.filter((_, index) => index !== editing.index),
  );

  if ("error" in result) {
    return result;
  }

  const [domain, ...rest] = result.domains;
  if (!domain || rest.length > 0) {
    return { error: "Enter a single domain" };
  }

  return { domain };
}

export function AllowedDomainsSetting(props: {
  ref: React.Ref<AllowedDomainsSettingRef>;
  value: string;
  onChange: (value: string) => void;
  savedDomains: string[];
  errorText: string | undefined;
  isUpdatingProject: boolean;
  handleSubmit: () => void;
}) {
  const domains = toUniqueDomains(props.value);
  const allowAll = domains.includes("*");
  const hasUnsavedChanges =
    joinWithComma(domains) !==
    joinWithComma(toUniqueDomains(joinWithComma(props.savedDomains)));

  const newDomainInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const [newDomain, setNewDomain] = useState("");
  const [newDomainError, setNewDomainError] = useState<string>();
  const [editing, setEditing] = useState<EditingRow>();
  // restored when switching back from "Allow all domains"
  const [specificDomains, setSpecificDomains] = useState(() =>
    domains.filter((domain) => domain !== "*"),
  );

  function updateDomains(newDomains: string[]) {
    props.onChange(joinWithComma(newDomains));
  }

  function handleAccessChange(access: string) {
    if (access === "all") {
      setSpecificDomains(domains);
      setEditing(undefined);
      updateDomains(["*"]);
    } else {
      updateDomains(specificDomains);
    }
  }

  function handleAdd() {
    const result = parseNewDomains(newDomain, domains);
    if ("error" in result) {
      setNewDomainError(result.error);
      return;
    }

    updateDomains([...result.domains, ...domains]);
    setNewDomain("");
    setNewDomainError(undefined);
    if (editing) {
      setEditing({ ...editing, index: editing.index + result.domains.length });
    }
    newDomainInputRef.current?.focus();
  }

  function handleEditDone() {
    if (!editing) {
      return;
    }

    const result = parseEditedDomain(editing, domains);
    if ("error" in result) {
      setEditing({ ...editing, error: result.error });
      return;
    }

    updateDomains(replaceAt(domains, editing.index, result.domain));
    setEditing(undefined);
  }

  function handleDelete(index: number) {
    updateDomains(domains.filter((_, i) => i !== index));
    if (editing && index < editing.index) {
      setEditing({ ...editing, index: editing.index - 1 });
    }
  }

  function applyPendingInput() {
    let updatedDomains = domains;

    if (!allowAll && editing) {
      const result = parseEditedDomain(editing, updatedDomains);
      if ("error" in result) {
        setEditing({ ...editing, error: result.error });
        editInputRef.current?.focus();
        return false;
      }
      updatedDomains = replaceAt(updatedDomains, editing.index, result.domain);
    }

    if (!allowAll && newDomain.trim()) {
      const result = parseNewDomains(newDomain, updatedDomains);
      if ("error" in result) {
        setNewDomainError(result.error);
        newDomainInputRef.current?.focus();
        return false;
      }
      updatedDomains = [...result.domains, ...updatedDomains];
    }

    if (updatedDomains !== domains) {
      updateDomains(updatedDomains);
      setNewDomain("");
      setNewDomainError(undefined);
      setEditing(undefined);
    }

    return true;
  }

  useImperativeHandle(props.ref, () => ({ applyPendingInput }));

  return (
    <SettingsCard
      bottomText={
        hasUnsavedChanges
          ? "You have unsaved changes. Changes to domain restrictions may take up to 5 minutes to take effect"
          : "This is only applicable for web applications. Changes to domain restrictions may take up to 5 minutes to take effect"
      }
      errorText={props.errorText || editing?.error}
      header={{
        description:
          "Only allow Client ID to be used on specific domains to prevent unauthorized use",
        title: "Domain Restrictions",
      }}
      noPermissionText={undefined}
      saveButton={{
        disabled: false,
        isPending: props.isUpdatingProject,
        onClick: props.handleSubmit,
      }}
    >
      <div className="flex flex-col gap-6">
        <RadioGroup
          aria-label="Allowed Domains"
          className="flex flex-col gap-3 sm:flex-row sm:gap-6"
          onValueChange={handleAccessChange}
          value={allowAll ? "all" : "specific"}
        >
          <Label className="flex cursor-pointer items-center gap-2">
            <RadioGroupItem value="all" />
            Allow all domains
          </Label>
          <Label className="flex cursor-pointer items-center gap-2">
            <RadioGroupItem value="specific" />
            Restrict to specific domains
          </Label>
        </RadioGroup>

        {allowAll ? (
          <Alert variant="warning">
            <AlertTitle className="text-sm">Unrestricted Web Access</AlertTitle>
            <AlertDescription>
              Requests from all origins will be authorized. Your key can be
              misused by other websites
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <TableContainer
              className="whitespace-normal"
              scrollableContainerClassName="max-h-[480px]"
            >
              <Table>
                <TableHeader className="sticky top-0 z-10 border-b-0 shadow-[inset_0_-1px_0_hsl(var(--border))]">
                  <TableRow>
                    <TableHead className="px-4 py-3">Domain</TableHead>
                    <TableHead className="w-[116px] px-4 py-3">
                      Actions
                    </TableHead>
                  </TableRow>
                  <TableRow>
                    <TableCell className="px-4 py-3 align-top">
                      <DomainInput
                        error={newDomainError}
                        label="New domain"
                        onChange={(value) => {
                          setNewDomain(value);
                          setNewDomainError(undefined);
                        }}
                        onSubmit={handleAdd}
                        ref={newDomainInputRef}
                        value={newDomain}
                      />
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top">
                      <Button
                        className="h-10 w-full"
                        onClick={handleAdd}
                        type="button"
                        variant="outline"
                      >
                        Add
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableHeader>

                {domains.length > 0 && (
                  <TableBody>
                    {domains.map((domain, index) =>
                      editing?.index === index ? (
                        <TableRow key="editing">
                          <TableCell className="px-4 py-3 align-top">
                            <DomainInput
                              autoFocus
                              error={editing.error}
                              label={`Edit ${domain}`}
                              onCancel={() => setEditing(undefined)}
                              onChange={(value) => setEditing({ index, value })}
                              onSubmit={handleEditDone}
                              ref={editInputRef}
                              value={editing.value}
                            />
                          </TableCell>
                          <TableCell className="px-4 py-3 align-top">
                            <div className="flex gap-2">
                              <RowAction
                                icon={CheckIcon}
                                label="Done"
                                onClick={handleEditDone}
                              />
                              <RowAction
                                icon={XIcon}
                                label="Cancel"
                                onClick={() => setEditing(undefined)}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        <TableRow key={domain}>
                          <TableCell className="px-4 py-3 [overflow-wrap:anywhere]">
                            {domain}
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex gap-2">
                              <RowAction
                                icon={PencilIcon}
                                label={`Edit ${domain}`}
                                onClick={() =>
                                  setEditing({ index, value: domain })
                                }
                              />
                              <RowAction
                                icon={Trash2Icon}
                                label={`Delete ${domain}`}
                                onClick={() => handleDelete(index)}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      ),
                    )}
                  </TableBody>
                )}
              </Table>
            </TableContainer>

            <ul className="flex list-disc flex-col gap-1.5 py-1 pl-3 text-muted-foreground text-sm [&>li]:pl-1">
              <li>
                <span className="inline-block rounded bg-muted px-2 font-mono text-xs">
                  *.thirdweb.com
                </span>{" "}
                accepts all{" "}
                <span className="inline-block rounded bg-muted px-2 font-mono text-xs">
                  .thirdweb.com
                </span>{" "}
                sites
              </li>
              <li>
                Authorize localhost URLs with{" "}
                <span className="inline-block rounded bg-muted px-2 font-mono text-xs">
                  {"localhost:<port>"}
                </span>
              </li>
              <li>
                Add multiple domains at once by separating them with commas or
                new lines
              </li>
            </ul>

            {domains.length === 0 && (
              <Alert variant="warning">
                <AlertTitle className="text-sm">
                  No Domains Configured
                </AlertTitle>
                <AlertDescription>
                  This will deny requests from all origins, rendering the key
                  unusable in frontend applications. <br /> Proceed only if you
                  intend to use this key in server or native apps environments
                </AlertDescription>
              </Alert>
            )}
          </>
        )}
      </div>
    </SettingsCard>
  );
}

function DomainInput(props: {
  ref?: React.Ref<HTMLInputElement>;
  label: string;
  value: string;
  error: string | undefined;
  autoFocus?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
}) {
  return (
    <div>
      <Input
        aria-invalid={!!props.error}
        aria-label={props.label}
        autoCapitalize="none"
        autoFocus={props.autoFocus}
        onChange={(e) => props.onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            props.onSubmit();
          } else if (e.key === "Escape") {
            props.onCancel?.();
          }
        }}
        onPaste={(e) => {
          // inputs drop line breaks, which would merge a pasted list into one entry
          const text = e.clipboardData.getData("text").trim();
          if (!/[\r\n]/.test(text)) {
            return;
          }
          e.preventDefault();
          const { selectionStart, selectionEnd, value } = e.currentTarget;
          props.onChange(
            value.slice(0, selectionStart ?? value.length) +
              text.split(/\s*[\r\n]+\s*/).join(", ") +
              value.slice(selectionEnd ?? value.length),
          );
        }}
        placeholder="example.com"
        ref={props.ref}
        spellCheck={false}
        value={props.value}
      />
      {props.error && (
        <p className="mt-2 text-destructive-text text-sm [overflow-wrap:anywhere]">
          {props.error}
        </p>
      )}
    </div>
  );
}

function RowAction(props: {
  icon: React.FC<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={props.label}
      className="size-9 p-0"
      onClick={props.onClick}
      type="button"
      variant="outline"
    >
      <props.icon className="size-4" />
    </Button>
  );
}
