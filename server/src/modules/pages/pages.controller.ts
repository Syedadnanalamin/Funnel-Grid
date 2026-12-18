import type { NextFunction, Request, Response } from "express";
import * as pagesService from "./pages.service";
import type {
  CreatePageInput,
  GenerateAiInput,
  UpdatePageSettingsInput,
} from "./pages.validation";

export async function listClientPages(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.listClientPages(req.authUser!.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getClientPageById(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.getClientPageById(req.authUser!.id, String(req.params.pageId));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function generatePageWithAi(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.generatePageContent(req.authUser!.id, req.body as GenerateAiInput);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function createPage(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.createPage(req.authUser!.id, req.body as CreatePageInput);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function updatePageSettings(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.updatePageSettings(
      req.authUser!.id,
      String(req.params.pageId),
      req.body as UpdatePageSettingsInput,
    );
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getPublicPageBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await pagesService.getPublicPageBySlug(String(req.params.slug));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
