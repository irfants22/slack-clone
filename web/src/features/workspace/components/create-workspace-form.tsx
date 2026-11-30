"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  CreateWorkspaceFormValues,
  createWorkspaceSchema,
} from "../schemas/create-workspace.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { workspaceService } from "../services/workspace.service";
import axios from "axios";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CreateWorkspaceFormProps {
  onCreated: () => void;
  onCancel: () => void;
}

const CreateWorkspaceForm = ({ onCreated, onCancel }: CreateWorkspaceFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateWorkspaceFormValues>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = async (values: CreateWorkspaceFormValues) => {
    setServerError(null);

    try {
      await workspaceService.create({
        name: values.name.trim(),
      });

      onCreated();
    } catch (error) {
      if (axios.isAxiosError<{ message?: string; errors?: string | string[] }>(error)) {
        const data = error.response?.data;

        if (Array.isArray(data?.errors)) {
          setServerError(data.errors.join(", "));
        } else {
          setServerError(data?.message ?? "Unable to create workspace. Please try again.");
        }
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-xl border bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Create a workspace</h2>
        <p className="mt-1 text-sm text-gray-500">Give your workspace a name to get started.</p>
      </div>

      {serverError && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="workspace-name">Workspace name</Label>
        <Input
          id="workspace-name"
          placeholder="e.g. Development Team"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "workspace-name-error" : undefined}
          {...register("name")}
        />

        {errors.name && (
          <p id="workspace-name-error" className="text-sm text-red-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="bg-purple-950 hover:bg-purple-900">
          {isSubmitting ? "Creating..." : "Create workspace"}
        </Button>
      </div>
    </form>
  );
};

export default CreateWorkspaceForm;
